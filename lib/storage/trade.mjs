import {randomUUID} from "node:crypto";
import {isDeepStrictEqual} from "node:util";
import {approved,parseBook} from "../sources/trade.mjs";
import {check} from "../domain/values.mjs";

// Government indexes use literal and escaped parentheses interchangeably.
// Preserve the approved canonical URL. No path, query or host normalization.
export const canonicalLink=url=>url.replaceAll("(","%28").replaceAll(")","%29");
const now=()=>new Date().toISOString();

// The reviewed extract is a content allowlist. Never accept a new hash
// or a different set of parsed facts just because a filename still matches.
export function publishTrade(db,fetchBook,url,reviewed=approved) {
  const id=randomUUID();
  db.prepare("INSERT INTO runs(id,source_id,scope,started_at,status) VALUES(?,?,?,?,?)")
    .run(id,"np-customs",url,now(),"running");
  const finish=db.prepare("UPDATE runs SET status=?,reason=?,accepted=?,finished_at=? WHERE id=?");
  let candidate;
  try {
    check(/^https:\/\/giwmscdnone\.gov\.np\/media\/files\/[^/?#]+\.xlsx$/i.test(url),"release_url");
    candidate=fetchBook(url);
    check(!candidate.error && candidate.sha256,"download_failed");
    const match=reviewed.find(b=>canonicalLink(b.url)===canonicalLink(url) && b.sha256===candidate.sha256);
    check(match && candidate.url===url,"review_required");
    const parsed=parseBook({...candidate,url:match.url});
    const facts=parseBook(match);
    check(isDeepStrictEqual(facts,parsed.map(r=>({...r,retrievedAt:match.retrievedAt}))),"extract_mismatch");
    const period=facts[0].referencePeriod;
    const scope=period.labelBS+"/"+period.months;
    const digest=match.sha256;
    db.exec("BEGIN IMMEDIATE");
    const previous=db.prepare("SELECT digest FROM trade_current WHERE scope=?").get(scope)?.digest;
    const same=digest===previous;
    if(!same) {
      check(!db.prepare("SELECT digest FROM trade_books WHERE digest=?").get(digest),"replay");
      db.prepare("INSERT INTO trade_books VALUES(?,?,?,?,?,?)").run(digest,scope,url,match.retrievedAt,previous??null,id);
      const insert=db.prepare("INSERT INTO trade_facts VALUES(?,?,?,?)");
      for(const row of facts) insert.run(digest,row.flow,row.hsCode,JSON.stringify(row));
      db.prepare("INSERT INTO trade_current VALUES(?,?) ON CONFLICT(scope) DO UPDATE SET digest=excluded.digest").run(scope,digest);
    }
    const status=same?"unchanged":"saved";
    finish.run(status,null,same?0:facts.length,now(),id);
    db.exec("COMMIT");
    return {status,digest,scope,rows:facts.length};
  } catch(e) {
    if(db.isTransaction) db.exec("ROLLBACK");
    const reason=["download_failed","review_required","extract_mismatch","replay","schema","partners","scope","truncated","period_or_unit"].includes(e.code)?e.code:"invalid_or_unreachable";
    let staged=false;
    if(reason==="review_required" && candidate.url===url && /^[a-f0-9]{64}$/.test(candidate.sha256) && candidate.inspection) {
      try {
        const inspection=JSON.stringify(candidate.inspection);
        check(Buffer.byteLength(inspection)<=524288,"review_size");
        // Prepare diagnostics without promoting unapproved content.
        let diagnostic="unapproved_digest";
        try {parseBook(candidate);} catch(err) {
          diagnostic=err.message==="unreviewed_period"?"period_review":"schema_or_totals_review";
        }
        db.prepare("INSERT INTO trade_review VALUES(?,?,?,?,?,?) ON CONFLICT(digest,source_url) DO NOTHING")
          .run(candidate.sha256,canonicalLink(url),now(),id,diagnostic,inspection);
        staged=true;
      } catch { /* A failed staging write still records a rejected run below. */ }
    }
    finish.run("rejected",reason,0,now(),id);
    return {status:"rejected",reason,staged};
  }
}
