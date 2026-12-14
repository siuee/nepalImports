import { openArchive,ingest } from "../lib/storage/archive.mjs";
import { boards } from "../lib/sources/markets.mjs";
import { fetchBoard } from "../lib/sources/market.mjs";
import { indexes,discover,stageLinks } from "../lib/sources/customs.mjs";
import { setTimeout as wait } from "node:timers/promises";

const [mode,market] = process.argv.slice(2);
if (!process.env.ARCHIVE_PATH || !["markets","customs","init"].includes(mode))
  throw Error("Set ARCHIVE_PATH and select init, markets [market-id], or customs");
const db = openArchive(process.env.ARCHIVE_PATH);
try {
  if (mode === "markets") {
    const targets = boards.filter(b => !market || b.market.id === market);
    if (!targets.length) throw Error("Invalid market");
    for (const b of targets) {
      const result = await ingest(db,b,fetchBoard);
      console.log(JSON.stringify({market:b.market.id,...result}));
      if (result.status === "rejected") process.exitCode = 1;
      await wait(750);
    }
  }
  if (mode === "customs") {
    for (const page of indexes) {
      try {
        const links = await discover(page);
        console.log(JSON.stringify({page,pendingReview:stageLinks(db,links),found:links.length}));
      } catch {
        console.error(JSON.stringify({page,error:"discovery_failed"}));
        process.exitCode = 1;
      }
      await wait(750);
    }
  }
} finally { db.close(); }
