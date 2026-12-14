import assert from "node:assert/strict";
import {test} from "node:test";
import {compareOutput} from "../lib/analytics/physical.mjs";
test("AG-04 · same-area comparisons use only supplied yields and allow negative changes",()=>{
  assert.deepEqual(compareOutput(2,2,2.5),{baseline:4,scenario:5,delta:1,unit:"t",evidenceType:"user_scenario"});
  assert.equal(compareOutput(2,2.5,2).delta,-1);
  for(const bad of [undefined,null,-1,Infinity,"",NaN]) assert.equal(compareOutput(2,bad,2),null);
  assert.equal(compareOutput(0,1,2),null);
});
