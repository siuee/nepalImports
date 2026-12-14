// Opt-in. Public source checks only. No persistence or credentials.
// Report availability separately from offline regression results.
import {setTimeout as wait} from "node:timers/promises";
import {boards} from "../lib/sources/markets.mjs";
import {fetchBoard} from "../lib/sources/market.mjs";
import {checkDemo} from "../lib/sources/narcSoil.mjs";
import {discover,indexes} from "../lib/sources/customs.mjs";
import {fetchNrbForex} from "../lib/live/nrb.js";

async function report(label,read) {
  try {
    const sample = await read();
    console.info("source-check",label,JSON.stringify(sample));
  } catch (error) {
    const code = error?.code ?? error?.cause?.code;
    const reason = typeof code === "string" && /^[a-zA-Z_]{1,40}$/.test(code) ? code : "request_failed";
    console.warn("::warning::source-check "+label+" unavailable "+reason);
    if (!process.env.CI) process.exitCode = 1;
  }
}
for (const b of boards.slice(0,2)) {
  await report(b.sourceId,async () => {
    const r = await fetchBoard(b);
    return {day:r.referenceDate,rows:r.count,unmapped:r.unmapped,hash:r.rawHash};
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
for (const page of indexes) {
  await report("np-customs",async () => ({page,links:(await discover(page)).length}));
  await wait(1000);
}
