import {test} from "node:test";
import assert from "node:assert/strict";
import books from "../data/trade-releases.json" with {type:"json"};
import {openArchive} from "../lib/storage/archive.mjs";
import {publishTrade} from "../lib/storage/trade.mjs";

test("IN-08 · publish reviewed releases once, preserve verified rows through changes and rejection",()=>{
  const db=openArchive(":memory:");
  try {
    const first=books[0];
    const run=(b,list)=>publishTrade(db,()=>b,b.url,list);
    const count=()=>db.prepare("SELECT count(*) n FROM published_trade").get().n;
    assert.equal(db.prepare("PRAGMA user_version").get().user_version,2);
    for (const b of books) {
      assert.equal(run(b).status,"saved");
      assert.equal(run(b).status,"unchanged");
    }
    assert.equal(count(),29);
    const revised=structuredClone(first);
    revised.sha256="a".repeat(64);
    assert.equal(run(revised).reason,"review_required");
    const damaged=structuredClone(first);
    damaged.inspection["4_Imports_By_Commodity_Partner"].sample.pop();
    assert.equal(run(damaged).status,"rejected");
    assert.equal(count(),29);
    db.exec("CREATE TRIGGER fail BEFORE INSERT ON trade_facts BEGIN SELECT RAISE(ABORT,'fail'); END");
    assert.equal(run(revised,[revised]).status,"rejected");
    assert.equal(count(),29);
    db.exec("DROP TRIGGER fail");
    assert.equal(run(revised,[revised]).status,"saved");
    assert.equal(run(first).reason,"replay");
    assert.equal(db.prepare("SELECT count(*) n FROM trade_books").get().n,3);
    assert.equal(count(),29);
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
