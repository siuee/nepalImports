import {acquire} from "../lib/sources/http.mjs";
import {annualListing,bulletinListing,ministryIndex} from "../lib/sources/publications.mjs";
import {dhmIndex,weekly} from "../lib/sources/weekly.mjs";
import {registry} from "../lib/sources/registry.mjs";
import {production} from "../lib/sources/production.mjs";
import {createHash} from "node:crypto";

const ministry=registry.find(s=>s.id==="np-ag-stats");
for(const [name,index,parse,expected,scope] of [
  ["dhm",dhmIndex,bulletinListing,weekly.sourceUrl,weekly.issueDate],
  ["ministry",ministryIndex,annualListing,ministry.url,Number(production[0].fiscalYear.slice(0,4))]
]) {
  try {
    const {data,bytes}=await acquire(index,{signal:AbortSignal.timeout(15000)});
    const [item]=parse(data);
    const known=item.url===expected && (item.issueDate??item.year)===scope;
    console.log(JSON.stringify({name,index,checkedAt:new Date().toISOString(),indexSha256:createHash("sha256").update(bytes).digest("hex"),
      latest:item,status:known?"index_matches":"review_required"}));
    if(!known) process.exitCode=1;
  } catch(e) {
    console.error(JSON.stringify({name,status:"unavailable",reason:e.code??"transport_or_schema"}));
    process.exitCode=1;
  }
}
