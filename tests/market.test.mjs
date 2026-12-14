// Synthetic fixtures for parser and storage boundaries only.
import { test } from "node:test";
import assert from "node:assert/strict";
import { boardDay, parseNprAmount, kathmanduDay } from "../lib/domain/values.mjs";
import { boards, identify } from "../lib/sources/markets.mjs";
import { fetchBoard, parseMarket, validateRelease } from "../lib/sources/market.mjs";
import { acquire } from "../lib/sources/http.mjs";
import { refreshRoute, runRefresh } from "../lib/ingestion/refresh.mjs";
import { resolveMarket, priceHandler } from "../lib/prices/resolvePrices.mjs";
import { snapshotStore } from "../lib/prices/snapshotStore.mjs";

const [kal,amp] = boards;
function fixture(board,n=10,day="2024-02-29",avg="१२") {
  const tag = board === kal ? 'id="commodityPriceParticular"' : 'class="cols-5"';
  return '<h4 class="bottom-head export-title-date">'+day+'</h4><table '+tag+'><thead><tr>'+
    ["कृषि उपज","ईकाइ","न्यूनतम","अधिकतम","औसत"].map(h => "<th>"+h+"</th>").join("")+
    "</tr></thead><tbody>"+Array.from({length:n},(_,i) =>
      "<tr><td>fixture"+i+"</td><td>के.जी.</td><td>रू ०</td><td>२०</td><td>"+avg+"</td></tr>").join("")+"</tbody></table>";
}
const parse = (b,...args) => parseMarket(b,fixture(b,...args));
const memory = () => {
  let held = false;
  const map = new Map(), logs = new Map();
  return {
    claim:async () => held ? false : held=true,release:async () => {held=false;},
    read:async b => map.get(b),status:async b => logs.get(b),
    record:async (b,r) => logs.set(b,r),
    setSnapshotResult:async (b,v,p) => {
      if (p?.sourceReleaseId === v.sourceReleaseId) return {ok:true,saved:false};
      map.set(b,v); return {ok:true,saved:true};
    },
  };
};

test("TR-03 and IN-09 · exact dates, zero and malformed prices", () => {
  assert.equal(boardDay("वि.सं. मङ्सिर २८, २०८३"),"2026-12-14");
  assert.equal(boardDay("मिति: मंसिर 27, 2083"),"2026-12-13");
  assert.equal(kathmanduDay(new Date("2026-12-13T18:15Z")),"2026-12-14");
  assert.equal(parseNprAmount("रु. ०"),0);
  assert.equal(parseNprAmount("१,२३,४५६.५०"),123456.5);
  for (const raw of ["","—",null,"NaN","-1","3x","4.5.6","1,2","USD 1"]) assert.equal(parseNprAmount(raw),null);
  for (const day of ["2023-02-29","2083-13-01","2083-08-32","", "2023-01-02 2024-01-01"]) assert.throws(() => boardDay(day));
});
test("MK-01/02/03/04/06 · no fuzzy matching or assumed units", () => {
  assert.equal(identify(kal,"Ginger").commodityId,null);
  assert.equal(identify(kal,"Dried Ginger").commodityId,null);
  assert.notEqual(identify(amp,"गोलभेंडा ठुलो (नेपाली)").commodityId,identify(amp,"गोलभेंडा ठुलो (भारतीय)").commodityId);
  assert.equal(parse(amp).quoteStage,"wholesale");
  assert.equal(parseMarket(kal,fixture(kal).replace("के.जी.","गोटा")).items[0].unit,"piece");
  assert.equal(parseMarket(kal,fixture(kal).replace("के.जी.","प्रति गोटा")).items[0].unit,"piece");
  assert.equal(parseMarket(kal,fixture(kal).replace("के.जी.","के\u200D.जी")).items[0].unit,"kg");
  for (const bad of ["","crate","अज्ञात"]) assert.throws(() => parseMarket(kal,fixture(kal).replace("के.जी.",bad)));
  assert.throws(() => parse(kal,10,undefined,"22"));
  assert.throws(() => parseMarket(kal,fixture(kal).replace("fixture1","fixture0")));
});
test("TR-02 · provenance or altered values invalidate even saved releases", () => {
  const v = parse(kal);
  assert.throws(() => validateRelease(kal,{...v,sourceUrl:null}));
  assert.throws(() => validateRelease(amp,v));
  v.items[0].average = 14;
  assert.throws(() => validateRelease(kal,v));
});
test("IN-01/02/03 · replay, corrections, failure and last good", async () => {
  const store = memory();
  const run = fetcher => runRefresh({store,targets:[kal],fetcher});
  const a = parse(kal);
  assert.equal((await run(() => a)).savedSnapshots,1);
  assert.equal((await run(() => parse(kal))).unchanged,1);
  const revised = parse(kal,10,undefined,"13");
  assert.notEqual(a.sourceReleaseId,revised.sourceReleaseId);
  assert.equal((await run(() => revised)).savedSnapshots,1);
  for (const fetcher of [() => parse(kal,0),() => parse(kal,5),() => parse(kal,10,"2023-02-01"),
    () => parseMarket(kal,fixture(kal).replace("औसत","surprise")),() => {throw Error("private diagnostic");}]) {
    const runResult = await run(fetcher);
    assert.equal(runResult.status,"failed");
    assert.doesNotMatch(JSON.stringify(runResult),/private/);
    const cached = await resolveMarket(kal,store);
    assert.equal(cached.sourceReleaseId,revised.sourceReleaseId);
    assert.equal(cached.fetchedAt,revised.fetchedAt);
    assert.equal(cached.degraded,true);
    assert.equal(cached.freshness,"stale");
  }
});
test("IN-04/05/06 · acknowledgement, partial failure and overlapping runs",async () => {
  const store = memory();
  const run = () => runRefresh({store,targets:[kal,amp],fetcher:b => parse(b),gapMs:0});
  const [a,b] = await Promise.all([run(),run()]);
  assert.equal(a.status,"success"); assert.equal(b.status,"busy");
  const original = store.setSnapshotResult;
  store.setSnapshotResult = (...args) => args[0] === kal ? {ok:false} : original(...args);
  assert.equal((await run()).status,"partial");
  store.setSnapshotResult = async () => ({ok:false});
  const failed = await run();
  assert.equal(failed.savedSnapshots,0); assert.equal(failed.ok,false);
  for (const result of [null,0,"lost_lease","conflict","replay"]) {
    const s = snapshotStore({eval:async () => result});
    assert.equal((await s.setSnapshotResult(kal,parse(kal),null,"id")).ok,false);
  }
});
test("IN-07 · missing auth, invalid query and missing store",async () => {
  assert.equal((await refreshRoute(new Request("https://example.org"))).status,401);
  assert.equal((await priceHandler()(new Request("https://example.org?source=ampis&market=invalid"))).status,400);
  assert.equal((await runRefresh({store:null})).ok,false);
  assert.equal((await resolveMarket(kal,memory())).fetchedAt,null);
});
test("SEC-01/02 · allowlist, size, redirect, type, markup and board transport",async () => {
  let calls=0;
  const transport=async (url,opts) => {
    calls++;
    assert.equal(opts.redirect,"error");
    return new Response(fixture(amp),{headers:{"content-type":"text/html"}});
  };
  assert.equal((await fetchBoard(amp,transport)).count,10);
  await assert.rejects(acquire("https://ampis.gov.np.invalid/",{transport}));
  assert.equal(calls,1);
  for (const response of [new Response("oops"),Response.redirect("https://example.org"),
    new Response("abc",{headers:{"content-type":"text/html","content-length":"3000000"}})]) {
    await assert.rejects(acquire(kal.sourceUrl,{transport:async () => response}));
  }
  assert.throws(() => parseMarket(kal,fixture(kal).replace("fixture0","&lt;script&gt;")));
});

import {openArchive,ingest} from "../lib/storage/archive.mjs";
import {backup} from "node:sqlite";
import {mkdtempSync,rmSync} from "node:fs";
import {join} from "node:path";
import {tmpdir} from "node:os";
import {indexes,discover,stageLinks} from "../lib/sources/customs.mjs";

test("Migration, revision history, failed SQL transaction and restored backup",async () => {
  const dir = mkdtempSync(join(tmpdir(),"ni-archive-"));
  const db = openArchive(":memory:");
  const ingestOne = fn => ingest(db,kal,fn);
  try {
    const a = parse(kal);
    assert.equal((await ingestOne(() => a)).status,"saved");
    assert.equal((await ingestOne(() => a)).status,"unchanged");
    assert.equal((await ingestOne(() => parse(kal,10,undefined,"11"))).status,"saved");
    assert.equal((await ingestOne(() => a)).reason,"replay");
    assert.equal((await ingestOne(() => {throw Error("private") })).reason,"ingestion_failure");
    db.exec("CREATE TRIGGER fail BEFORE INSERT ON quotes BEGIN SELECT RAISE(ABORT,'sql fault'); END");
    assert.equal((await ingestOne(() => parse(kal,10,"2024-03-01"))).status,"rejected");
    const dest = join(dir,"backup.sqlite");
    await backup(db,dest);
    const restored = openArchive(dest);
    try {
      assert.equal(restored.prepare("PRAGMA integrity_check").get().integrity_check,"ok");
      assert.equal(restored.prepare("SELECT count(*) n FROM releases").get().n,2);
      assert.equal(restored.prepare("SELECT count(*) n FROM quotes").get().n,20);
      assert.equal(restored.prepare("SELECT count(*) n FROM accepted_days").get().n,1);
      assert.equal(restored.prepare("SELECT count(*) n FROM runs WHERE status='rejected'").get().n,3);
      assert.equal(restored.prepare("SELECT avg_npr FROM quotes JOIN accepted_days USING(release_id)").get().avg_npr,11);
    } finally {restored.close();}
  } finally {db.close(); rmSync(dir,{recursive:true,force:true});}
});

test("Customs discovery stages only approved links and ignores duplicates",async () => {
  const db = openArchive(":memory:");
  const transport = host => async () => new Response('<a href="https://'+host+'/media/files/test.xlsx">कार्तिकसम्म</a>',
    {headers:{"content-type":"text/html"}});
  try {
    const links = await discover(indexes[0],transport("giwmscdnone.gov.np"));
    assert.equal(stageLinks(db,links),1);
    assert.equal(stageLinks(db,links),0);
    assert.equal(db.prepare("SELECT review FROM discoveries").get().review,"pending");
    await assert.rejects(discover(indexes[0],transport("example.org")));
    await assert.rejects(discover("https://example.org"));
  } finally {db.close();}
});

import { execFileSync } from "node:child_process";

test("Redis server · atomic publish, replay and lease ownership", {
  skip: !process.env.TEST_REDIS_CONTAINER,
},async () => {
  const id = process.env.TEST_REDIS_CONTAINER;
  assert.match(id,/^[a-f0-9]{12,64}$/);
  // Ephemeral CI service only. No access to a hosted Redis account.
  const cmd = (...args) => JSON.parse(execFileSync("docker",["exec",id,"redis-cli","--json",...args],{encoding:"utf8"}));
  const store = snapshotStore({
    set:async (k,v,opts) => cmd("SET",k,typeof v === "string" ? v : JSON.stringify(v),...(opts ? ["NX","EX",String(opts.ex)] : [])),
    get:async k => JSON.parse(cmd("GET",k)),
    mget:async (...keys) => cmd("MGET",...keys).map(v=>JSON.parse(v)),
    eval:async (script,keys,args) => cmd("EVAL",script,String(keys.length),...keys,...args),
  });
  const run = fetcher => runRefresh({store,targets:[kal],fetcher});
  const a = parse(kal);
  assert.equal((await run(() => a)).savedSnapshots,1);
  assert.equal((await run(() => a)).unchanged,1);
  const revision = parse(kal,10,undefined,"15");
  assert.equal((await run(() => revision)).savedSnapshots,1);
  assert.equal((await run(() => a)).kalimati.error,"replay");
  assert.equal((await store.read(kal)).sourceReleaseId,revision.sourceReleaseId);
  assert.deepEqual(await store.history(kal,["2024-02-28","2024-02-29"]),[revision]);
  assert.ok(await store.claim("owner"));
  assert.equal((await run(() => a)).status,"busy");
  assert.equal((await store.setSnapshotResult(kal,a,revision,"other")).error,"lost_lease");
  await store.release("other");
  assert.equal(await store.claim("other"),false);
  await store.release("owner");
});

import {history,calendar,summarize} from "../lib/analytics/history.mjs";
test("MK-05 · sparse history, exact units, no repeated days or stale aliases",async()=>{
  const days=calendar("2024-02");
  assert.equal(days.length,29);
  const rows=days.map((day,i)=>parseMarket(kal,fixture(kal,10,day,String(i%20)).replace("fixture0","अदुवा")));
  const series=(values,unit="kg")=>summarize(kal,days,"ginger-unspecified",unit,values);
  assert.equal(series(rows.slice(0,14)).statistics,null);
  assert.deepEqual(series(rows.slice(0,16)).statistics,{median:7.5,low:0,high:15});
  assert.equal(series(rows,"piece").observedDays,0);
  assert.throws(()=>series([rows[0],rows[0]]));
  const req=new Request("https://example.org/?market=kalimati&month=2024-02&commodityId=ginger-unspecified&unit=kg");
  assert.equal((await history(req,null)).status,503);
  assert.equal((await history(new Request(req.url+"&unit=kg"),null)).status,400);
  assert.equal((await (await history(req,{history:async()=>rows})).json()).observedDays,29);
});

import {compareQuotes} from "../lib/analytics/quotes.mjs";
test("MK-06 · match only same date, exact label, unique variant, unit and separate market",()=>{
  const a=parseMarket(amp,fixture(amp).replace("fixture0","बन्दा (लोकल)"));
  const b=parseMarket(boards[5],fixture(boards[5],10,"2024-02-29","10").replace("fixture0","बन्दा (लोकल)"));
  assert.equal(compareQuotes(a,b)[0].difference,2);
  assert.deepEqual(compareQuotes(a,a),[]);
  for (const fields of [{unit:"piece"},{commodity:"बन्दा (तराई)"},{average:100},{catalogMatch:false}]) {
    assert.deepEqual(compareQuotes(a,{...b,items:[{...b.items[0],...fields}]}),[]);
  }
  assert.deepEqual(compareQuotes(a,{...b,items:[...b.items,b.items[0]]}),[]);
  assert.deepEqual(compareQuotes(a,{...b,referenceDate:"2024-02-27"}),[]);
  assert.equal(identify(amp,"बन्दा (लोकल)","piece").catalogMatch,false);
  assert.equal(identify(boards[6],"बन्दा (लोकल)","kg").catalogMatch,false);
  const archived=structuredClone(a);
  delete archived.aliasVersion;
  Object.assign(archived.items[0],identify(amp,"बन्दा (लोकल)","kg",1));
  archived.unmapped++;
  assert.equal(validateRelease(amp,archived).items[0].catalogMatch,false);
});

test("A provider cooldown pauses sibling boards, preserves other sources and prevents immediate retry",async()=>{
  const store=memory();
  const calls=[];
  const fetcher=async b=>{
    calls.push(b);
    if (b===kal) return parse(kal);
    return fetchBoard(b,async()=>new Response("",{status:429,headers:{"Retry-After":"120"}}));
  };
  const run=()=>runRefresh({store,targets:[amp,boards[2],kal],fetcher,gapMs:0});
  const a=await run();
  assert.equal(a.status,"partial");
  assert.equal(a.ampis[1].deferred,true);
  assert.ok(Date.parse(a.ampis[1].retryAt)>Date.now());
  assert.deepEqual(calls,[amp,kal]);
  await run();
  assert.deepEqual(calls,[amp,kal,kal]);
});
