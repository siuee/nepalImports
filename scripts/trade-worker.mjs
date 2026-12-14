// A persistent local worker uses ARCHIVE_PATH. A connected CI audit uses
// a disposable database. Neither ever writes to GitHub or production.
import {execFileSync} from "node:child_process";
import {isAbsolute} from "node:path";
import {setTimeout as wait} from "node:timers/promises";
import {openArchive} from "../lib/storage/archive.mjs";
import {publishTrade,canonicalLink} from "../lib/storage/trade.mjs";
import {indexes,discover,stageLinks,latestLink} from "../lib/sources/customs.mjs";
import {approved} from "../lib/sources/trade.mjs";

const mode=process.argv[2];
if (!["seed","check","scheduled","monitor","backfill"].includes(mode)) throw Error("Select seed, check, monitor, scheduled or backfill");
const temporary=mode==="check" || mode==="monitor";
const path=temporary?":memory:":process.env.ARCHIVE_PATH;
if(!temporary && (!path || !isAbsolute(path))) throw Error("Set absolute ARCHIVE_PATH");
const db=openArchive(path);
const fetchBook=url=>{
  const result=JSON.parse(execFileSync(process.platform==="win32"?"python":"python3",
    ["scripts/check-workbooks.py",url,"--pilot"],{timeout:55000,encoding:"utf8",stdio:["ignore","pipe","pipe"]}));
  return {...result,url,retrievedAt:new Date().toISOString()};
};
try {
  if(mode==="seed") {
    for(const book of approved) {
      const outcome=publishTrade(db,()=>book,book.url);
      console.log(JSON.stringify(outcome));
      if(outcome.status==="rejected") process.exitCode=1;
    }
  } else if(mode==="backfill") {
    // Only reviewed URLs. Never replace a locally superseded digest by replay.
    for(const book of approved) {
      const prior=db.prepare("SELECT digest FROM trade_books WHERE digest=?").get(book.sha256);
      if(prior) continue;
      const outcome=publishTrade(db,fetchBook,book.url);
      console.log(JSON.stringify({url:book.url,...outcome}));
      if(outcome.status==="rejected") process.exitCode=1;
      await wait(1500);
    }
  } else {
    for(const page of indexes) {
      try {
        const links=await discover(page);
        const discovered=stageLinks(db,links);
        // Restrict publication to reviewed periods. Unseen files are
        // logged for schema review without overwriting the past.
        const link=latestLink(links);
        const reviewed=approved.find(b=>canonicalLink(b.url)===canonicalLink(link.link));
        const prior=db.prepare("SELECT retrieved_at FROM trade_books WHERE digest=?").get(reviewed?.sha256??"");
        const recheck=mode==="check" || new Date().getUTCDay()===0;
        const result=(prior || (mode==="monitor" && reviewed)) && !recheck ? {status:"link_matches_only",digest:reviewed.sha256} :
          publishTrade(db,fetchBook,link.link);
        console.log("trade-worker",JSON.stringify({page,discovered,latestLabel:link.label,knownLink:!!reviewed,...result}));
        if(result.status==="rejected") process.exitCode=1;
      } catch {
        console.error("trade-worker discovery unavailable",page);
        process.exitCode=1;
      }
      await wait(1000);
    }
  }
  console.log("Current trade rows",db.prepare("SELECT count(*) n FROM published_trade").get().n);
} finally {db.close();}
