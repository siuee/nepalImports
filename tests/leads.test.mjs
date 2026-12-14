import {test} from "node:test";
import assert from "node:assert/strict";
import {traceLead,answer} from "../lib/analytics/leads.mjs";
test("OP-01/02 · references cannot establish a buyer or missing facility",()=>{
  for(const topic of ["maize","cardamom"]) {
    const lead=traceLead(topic);
    assert.equal(lead.status,"research_only");
    assert.equal(lead.buyer,"unknown");
    assert.equal(lead.facilityCoverage,"unknown");
    assert.equal(lead.profit,null);
    assert.ok(lead.facts.every(f=>f.sourceUrl && f.sourceLocator && f.referencePeriod.labelBS));
    assert.equal(traceLead(topic,[]).status,"insufficient_evidence");
  }
});
test("AI-01/02 · only fixed topics enter published answers, no profit projection",()=>{
  assert.equal(answer("profit").status,"abstain");
  assert.equal(answer({topic:"maize",source:"https://example.org"}).status,"unsupported");
  assert.deepEqual(answer("<b>earn 999</b>").facts,[]);
});
