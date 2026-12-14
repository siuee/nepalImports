import {test} from "node:test";
import assert from "node:assert/strict";
import {approved as books} from "../lib/sources/trade.mjs";
import {openArchive} from "../lib/storage/archive.mjs";
import {publishTrade} from "../lib/storage/trade.mjs";

test("IN-08 · publish reviewed releases once, preserve verified rows through changes and rejection",()=>{
  const db=openArchive(":memory:");
  try {
    const first=books[0];
    const run=(b,list)=>publishTrade(db,()=>b,b.url,list);
    const count=()=>db.prepare("SELECT count(*) n FROM published_trade").get().n;
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,3);
    for (const b of books) {
      assert.equal(run(b).status,"saved");
      assert.equal(run(b).status,"unchanged");
    }
    assert.equal(count(),76);
    const revised=structuredClone(first);
    revised.sha256="a".repeat(64);
    assert.equal(run(revised).reason,"review_required");
    const damaged=structuredClone(first);
    damaged.inspection["4_Imports_By_Commodity_Partner"].sample.pop();
    assert.equal(run(damaged).status,"rejected");
    assert.equal(count(),76);
    db.exec("CREATE TRIGGER fail BEFORE INSERT ON trade_facts BEGIN SELECT RAISE(ABORT,'fail'); END");
    assert.equal(run(revised,[revised]).status,"rejected");
    assert.equal(count(),76);
    db.exec("DROP TRIGGER fail");
    assert.equal(run(revised,[revised]).status,"saved");
    assert.equal(run(first).reason,"replay");
    assert.equal(db.prepare("SELECT count(*) n FROM trade_books").get().n,7);
    assert.equal(count(),76);
    assert.equal(db.prepare("PRAGMA foreign_key_check").all().length,0);
  } finally {db.close();}
});

test("Equivalent parentheses require both identical digest and parsed content",()=>{
  const db=openArchive(":memory:");
  try {
    const item=books[0], url=item.url.replace("%28","(").replace("%29",")");
    const publish=(u)=>publishTrade(db,()=>({...item,url:u}),u);
    assert.equal(publish(url).status,"saved");
    assert.equal(publish(item.url).status,"unchanged");
    assert.equal(publish(url+"?changed").status,"rejected");
  } finally {db.close();}
});

import {latestLink} from "../lib/sources/customs.mjs";
test("Discovery selects the latest fiscal month regardless of list order",()=>{
  const first={label:"श्रावण",link:"one"},last={label:"कार्तिकसम्म",link:"four"};
  assert.equal(latestLink([first,last]),last);
  assert.equal(latestLink([last,first]),last);
  assert.throws(()=>latestLink([last,{label:"कात्तिक",link:"another"}]));
  assert.throws(()=>latestLink([]));
});
test("Changed workbooks enter private review once, never the public view",()=>{
  const db=openArchive(":memory:");
  try {
    const candidate=structuredClone(books[0]);
    candidate.sha256="b".repeat(64);
    candidate.inspection["5_Imports_By_Commodity"].header[0].C1="Unreviewed period";
    for(let i=0;i<2;i++) {
      const output=publishTrade(db,()=>candidate,candidate.url);
      assert.equal(output.staged,true);
      assert.equal(output.status,"rejected");
    }
    assert.equal(db.prepare("SELECT count(*) n FROM trade_review").get().n,1);
    assert.equal(db.prepare("SELECT review_reason FROM trade_review").get().review_reason,"period_review");
    assert.equal(db.prepare("SELECT count(*) n FROM published_trade").get().n,0);
    assert.equal(db.prepare("SELECT count(*) n FROM runs WHERE status='rejected'").get().n,2);
    candidate.sha256="c".repeat(64);
    candidate.inspection.extra="x".repeat(525000);
    assert.equal(publishTrade(db,()=>candidate,candidate.url).staged,false);
    assert.equal(db.prepare("SELECT count(*) n FROM trade_review").get().n,1);
  } finally {db.close();}
});
