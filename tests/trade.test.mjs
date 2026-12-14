import {test} from "node:test";
import assert from "node:assert/strict";
import {records,parseBook} from "../lib/sources/trade.mjs";
import books from "../data/trade-releases.json" with {type:"json"};
import {alignedValue,growth,displacement,peerDifference} from "../lib/analytics/comparability.mjs";

test("TR-07 · reconcile 76 commodity totals with country rows, disallow aggregate partners",()=>{
  assert.equal(records.length,76);
  assert.equal(new Set(records.map(r=>r.sourceReleaseId)).size,6);
  assert.equal(records.reduce((n,r)=>n+r.partners.length,0),169);
  for (const row of records) {
    assert.ok(row.hhi>0 && row.hhi<=1.000001);
    assert.ok(Math.abs(row.partners.reduce((s,p)=>s+p.valueShare,0)-1)<1e-8);
  }
  const bad=structuredClone(books[0]);
  const line=bad.inspection["6_Exports_By_Commodity_Partner"].sample[0];
  line.C169="World";
  assert.throws(()=>parseBook(bad));
  line.C169="India";line.E169="0";
  assert.throws(()=>parseBook(bad));
});
test("TR-06/08/10/11 · no mixed periods, unknown editions, zero bases or partial weights",()=>{
  const r={...records[0],hsEdition:"test",value:120},p={...r,value:100,referencePeriod:{...r.referencePeriod,labelBS:"2082/83"}};
  assert.equal(growth(r,p),20);
  assert.equal(growth(r,{...p,referencePeriod:records.at(-1).referencePeriod}),null);
  assert.equal(growth(r,{...p,hsEdition:null}),null);
  assert.equal(growth(r,{...p,value:0}),null);
  assert.deepEqual(alignedValue([{...r,partner:"A",quantity:4},{...r,partner:"B",quantity:null}]),
    {perReportedKg:30,valueCoverage:0.5,rows:1,totalRows:2});
  assert.equal(alignedValue([{...r,partner:"World"}]),null);
});
test("TR-09, OP-04 and AG-03 · mass requires matching forms, surplus stays unallocated",()=>{
  const row={...records[0],quantity:50,form:"paddy"};
  const s={...row,confirmed:true,extraKg:100};
  assert.deepEqual(displacement(row,s),{share:2,capped:50,unallocated:50});
  assert.equal(displacement(row,{...s,form:"milled"}),null);
  assert.equal(peerDifference({agrozone:"hill"},{agrozone:"plains"}),null);
});

test("Each value share uses its own flow, period and all-goods total",()=>{
  for(const r of records) {
    assert.equal(r.denominator.flow,r.flow);
    assert.equal(r.rawUnit,r.denominator.rawUnit);
    assert.equal(r.shareOfFlowValue,Number(r.rawValue)/Number(r.denominator.rawValue));
    assert.ok(r.shareOfFlowValue>=0 && r.shareOfFlowValue<=1);
  }
});
