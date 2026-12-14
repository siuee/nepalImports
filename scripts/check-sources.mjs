import {customsRecords,reviewedRecord} from "../lib/sources/customsRecords.mjs";
// Opt-in. Public source checks only. No persistence or credentials.
// Report availability separately from offline regression results.
import {execFileSync} from "node:child_process";
import {setTimeout as wait} from "node:timers/promises";
import {openArchive,ingest} from "../lib/storage/archive.mjs";
import {boards} from "../lib/sources/markets.mjs";
import {fetchBoard} from "../lib/sources/market.mjs";
import {checkDemo} from "../lib/sources/narcSoil.mjs";
import {discover,indexes} from "../lib/sources/customs.mjs";
import {fetchNrbForex} from "../lib/live/nrb.js";

async function report(label,read) {
  try {
    const sample = await read();
    if (sample.error) console.warn("::warning::source-check "+label+" failed "+sample.error);
    console.info("source-check",label,JSON.stringify(sample));
  } catch (error) {
    const code = error?.code ?? error?.cause?.code;
    const reason = typeof code === "string" && /^[a-zA-Z_]{1,40}$/.test(code) ? code : "request_failed";
    console.warn("::warning::source-check "+label+" unavailable "+reason);
    if (!process.env.CI) process.exitCode = 1;
  }
}
if (process.env.WORKBOOKS_ONLY !== "1") {
for (const b of boards.slice(0,2)) {
  await report(b.sourceId,async () => {
    const r = await fetchBoard(b);
    const db = openArchive(":memory:");
    try {
      const first = await ingest(db,b,() => r);
      const repeat = await ingest(db,b,() => r);
      const count = db.prepare("SELECT count(*) n FROM quotes").get().n;
      if (first.status !== "saved" || repeat.status !== "unchanged" || count !== r.count)
        throw Object.assign(Error(),{code:"archive_check"});
      return {day:r.referenceDate,rows:r.count,unmapped:r.unmapped,hash:r.rawHash,replay:repeat.status};
    } finally {db.close();}
  });
}
await report("np-nrb",async () => {
  const fx = await fetchNrbForex();
  return {date:fx.referenceDate,rateCount:Object.keys(fx.rates).length};
});
await report("np-narc-soil",async () => {
  const point = await checkDemo();
  return {availability:point.availability,flags:point.qualityFlags};
});
}
for (const page of indexes) {
  await report("np-customs",async () => {
    const links = await discover(page);
    if (process.env.CHECK_WORKBOOKS === "1") {
      // These fiscal pages list the latest release first. Never infer its reporting scope.
      await report("customs-workbook",async () => {
        const url = links[0].link;
        const result = JSON.parse(execFileSync("python3",["scripts/check-workbooks.py",url],{
          timeout:35000,encoding:"utf8",stdio:["ignore","pipe","pipe"],
        }));
        if (result.error) return result;
        const row = reviewedRecord({...result,url,retrievedAt:new Date().toISOString()});
        const same = customsRecords.some(r => r.rawHash === row.rawHash && r.quantity === row.quantity &&
          r.rawValue === row.rawValue && r.sourceLocator === row.sourceLocator &&
          JSON.stringify(r.partners) === JSON.stringify(row.partners));
        return {label:links[0].label,sha256:result.sha256,sourceLocator:row.sourceLocator,
          status:same ? "unchanged" : "review_required",error:same ? undefined : "pending_release"};
      });
    }
    return {page,links:links.length};
  });
  await wait(1000);
}
