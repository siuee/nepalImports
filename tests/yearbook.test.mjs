import {test} from "node:test";
import assert from "node:assert/strict";
import {trade,production,query,yearbook,productionRow,tradeRow} from "../lib/sources/yearbook.mjs";
import {DISTRICTS,PRODUCTS} from "../data/db.js";
import {buildMapData} from "../lib/nepalDistrictLookup.js";
import {readFileSync} from "node:fs";

test("TR-08 · original grouped codes, thousands and period are preserved",() => {
  const row = trade.find(r => r.hsCode === "07031000");
  assert.equal(row.value,2153633000);
  assert.equal(row.quantity,51544380);
  assert.equal(row.hsEdition,null);
  assert.equal(row.referencePeriod.type,"fiscal_year");
  assert.equal(row.freshness,"historical");
  assert.throws(() => tradeRow([7031000,"onion","Onion","",2,12]));
  assert.equal(new Set(trade.map(r => r.hsCode)).size,trade.length);
  for (const r of [...trade,...production]) {
    assert.equal(r.sourceUrl,yearbook.sourceUrl);
    assert.match(r.sourceLocator,/Table/);
    assert.equal(r.verification,"validated");
    assert.equal(r.referencePeriod.labelBS,"2080/81");
  }
});
test("AG-01/02 · published yield cross-check, no fabricated Byas estimate",async () => {
  assert.throws(() => productionRow(["maize","maize","",0,5,1]));
  assert.throws(() => productionRow(["maize","maize","",2,5,5]));
  for (const r of production) assert.equal(Number((r.production/r.area).toFixed(2)),r.publishedYield);
  const run = q => query(production,["geoId","cropId"],new Request("https://example.org/?"+q));
  assert.equal((await run("geoId=municipality:byas").json()).availability,"unavailable");
  assert.equal((await run("cropId=wheat").json()).data.length,1);
  assert.equal(run("foo=x").status,400);
});
test("UX-01 · unique routes, map and sitemap coverage",() => {
  const xml = readFileSync("public/sitemap.xml","utf8");
  for (const [group,rows] of [["districts",DISTRICTS],["products",PRODUCTS]]) {
    for (const r of rows) assert.ok(xml.includes("/"+group+"/"+r.slug+"</loc>"));
  }
  const data = buildMapData();
  assert.deepEqual(new Set(Object.values(data).map(r => r.ourId)),new Set(DISTRICTS.map(r => r.id)));
  assert.equal(data.Rukum.ourId,"rukum-e");
  assert.equal(data.Nawalparasi.ourId,"nawalparasi-w");
});

import extracts from "../data/customs.json" with {type:"json"};
import {customsRecords,reviewedRecord} from "../lib/sources/customsRecords.mjs";
import {GET as tradeApi} from "../app/api/trade/route.js";

test("Customs · independent partner and commodity records reconcile per period",async () => {
  for (const row of customsRecords) {
    assert.equal(row.quantity,row.partners.reduce((s,p) => s+p.quantity,0));
    assert.equal(row.hsCode,"07031000");
    assert.equal(row.verification,"validated");
  }
  const get = async suffix => (await tradeApi(new Request("https://example.org/api/trade?hsCode=07031000"+suffix))).json();
  const all = await get("");
  assert.equal(all.referencePeriod,null);
  assert.equal(all.referencePeriods.length,7);
  const annual = await get("&sourceId=np-customs&periodType=fiscal_year");
  assert.equal(annual.data.length,1);
  assert.equal(annual.data[0].quantity,194905317);
  const ytd = await get("&periodType=fiscal_ytd");
  assert.equal(ytd.data.length,5);
  for(const r of ytd.data) {
    const exact=await get("&sourceReleaseId="+r.sourceReleaseId);
    assert.deepEqual(exact.data,[r]);
  }
  assert.equal(ytd.data[0].value,2759973974);
});
test("Customs · unit drift, unrecognized fiscal scope and altered totals fail closed",() => {
  for (const change of [
    (a,b) => { b.sample[0].E182="0"; },
    (a,b) => { b.sample[0].F182="0"; },
    a => { a.sample[0].C80="PCS"; },
    a => { a.header[0].C1="annual"; },
    a => { a.last.E4793="0"; },
    (a,b) => { b.sample.push(b.sample[0]); },
    a => { a.sample[0].A80="7031000"; },
  ]) {
    const copy = structuredClone(extracts[0]);
    change(copy.inspection["5_Imports_By_Commodity"],copy.inspection["4_Imports_By_Commodity_Partner"]);
    assert.throws(() => reviewedRecord(copy));
  }
});
