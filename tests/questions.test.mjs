import assert from "node:assert/strict";
import {test} from "node:test";
import {explain,questions} from "../lib/analytics/questions.mjs";
import {GET} from "../app/api/evidence/route.js";
test("EN and NE answers cite the same approved releases and decline unsupported financial questions",()=>{
  for(const topic of Object.keys(questions)) {
    const en=explain(topic),ne=explain(topic,"ne");
    assert.deepEqual(en.facts.map(f=>f.id),ne.facts.map(f=>f.id));
    assert.equal(en.status,topic==="profit"?"abstain":"cited");
    assert.ok(en.facts.every(f=>f.id && f.sourceLocator && f.sourceUrl && f.referencePeriod && f.retrievedAt));
  }
  assert.match(explain("onion").facts[0].text,/194,905,317 kg/);
  assert.equal(explain("why").facts.length,2);
  assert.equal(explain("why","en",{records:[],production:[]}).status,"insufficient_evidence");
  for(const query of ["topic=onion&lang=np","topic=constructor&lang=en","topic=why&topic=water","topic=price&lang=ne&prompt=1"])
    assert.equal(GET(new Request("https://example.org/?"+query)).status,400);
});
