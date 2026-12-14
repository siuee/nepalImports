import {test} from "node:test";
import assert from "node:assert/strict";
import {assess} from "../lib/analytics/assessment.mjs";
const run=fields=>assess({geoId:"municipality:40702",cropId:"maize",varietyId:"deuti",zone:"mid_hill",...fields});

test("NARC elevation boundaries · no extrapolation to an approved field match",()=>{
  for (const elevationM of [699,700,1600,1601]) {
    const r=run({elevationM});
    assert.equal(r.domain.result,[700,1600].includes(elevationM)?"conditional":"mismatch");
    assert.equal(r.assessmentStatus,"insufficient_evidence");
    assert.ok(r.sources.includes(r.domain.sourceUrl));
    assert.equal(r.domain.variety.row,4);
  }
  assert.equal(run({}).domain.result,"unknown");
  assert.equal(run({zone:"unknown",elevationM:1000}).domain.result,"unknown");
  assert.equal(run({land:"prohibited",elevationM:1000}).assessmentStatus,"not_recommended_under_known_conditions");
  for (const bad of [{elevationM:null},{elevationM:Infinity},{zone:"other"},{varietyId:"xyz"},{cropId:"rice"}])
    assert.throws(()=>run(bad));
});
test("Maize domain · season and zone are independent, soil methods must agree",()=>{
  const ctx={varietyId:"rampur-8",zone:"terai"};
  assert.equal(run({...ctx,season:"monsoon"}).domain.result,"mismatch");
  assert.equal(run({...ctx,season:"winter"}).domain.result,"conditional");
  const r=run({lab:{value:6,depthCm:10,unit:"pH",method:"calcium_chloride",date:"2025-01-01"}});
  assert.equal(r.factors[1].phBand,null);
});
