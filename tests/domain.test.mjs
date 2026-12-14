import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePoint,checkDemo } from "../lib/sources/narcSoil.mjs";
import { productionTonnes,recoveredKg,monthlyFlow } from "../lib/analytics/physical.mjs";

// Test-only excerpt of NARC's documentation example.
const point = {lat:28.5737,lon:80.8068};
const data = {coord:{lat:28.574,lon:80.807},ph:"7.69 ",total_nitrogen:"0.08 %",p2o5:"38.9 kg/ha",
  slit:"55.51 %",clay:"16.54 %",sand:"29.96 %",fertilizer:{test:"private"}};
const parse = (record=data,p=point) => parsePoint(record,p,"2026-12-14T00:00:00Z");

test("SO-01/03 · values, basis and inconsistent texture",() => {
  const s = parse();
  assert.equal(s.fields.ph.value,7.69);
  assert.equal(s.fields.total_nitrogen.value,0.08);
  assert.equal(s.fields.p2o5.value,38.9);
  assert.equal(s.fields.silt.value,55.51);
  assert.equal(s.fields.silt.sourceKey,"slit");
  assert.equal(s.textureUsable,false);
  assert.equal(s.evidenceType,"modeled_estimate");
  assert.equal(s.referenceDate,null);
  assert.ok(!("fertilizer" in s));
});
test("SO-02 · missing values, point mismatch and outage",async () => {
  for (const ph of ["NA","",null,"7 kg/ha","7.1.1","15"]) assert.equal(parse({...data,ph}).fields.ph.value,null);
  assert.throws(() => parse(data,{lat:81,lon:28}));
  assert.throws(() => parse(data,{lat:27,lon:85}));
  await assert.rejects(checkDemo(async () => {throw Error("offline");}));
});
test("AG-04 OP-03 · physical scenarios, missing and zero",() => {
  assert.equal(productionTonnes(2,2.5),5);
  assert.equal(productionTonnes(null,2),null);
  assert.equal(recoveredKg(100,20),20);
  assert.equal(recoveredKg(100,null),null);
  assert.equal(recoveredKg(100,0),0);
  assert.equal(recoveredKg(100,101),null);
});
test("TR-04/05 · only consecutive compatible cumulative periods",() => {
  const records = [100,230,310].map((value,i) => ({value,month:i+1,fiscalYear:"fixture",periodType:"fiscal_ytd",
    scope:"fixture",edition:"test",seriesVersion:"a",unit:"NPR",verification:"validated"}));
  assert.deepEqual(records.map((r,i)=>monthlyFlow(r,records[i-1]).value),[100,130,80]);
  assert.equal(monthlyFlow(records[2],records[0]).value,null);
  assert.equal(monthlyFlow(records[2],{...records[1],value:240,seriesVersion:"b"}).reason,"revision_conflict");
});
