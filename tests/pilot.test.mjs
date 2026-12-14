import {test} from "node:test";
import assert from "node:assert/strict";
import {assess,evaluate} from "../lib/analytics/assessment.mjs";
import {crops} from "../lib/domain/crops.mjs";
import {municipalities,resolveMunicipality} from "../lib/sources/tanahu.mjs";
import {POST} from "../app/api/assessment/route.js";
import {GET} from "../app/api/soil/route.js";
import quotes from "../data/kawasoti-selection.json" with {type:"json"};
import {boardFor,identify} from "../lib/sources/markets.mjs";
import {boardDay} from "../lib/domain/values.mjs";
import model from "../data/damauli-soil.json" with {type:"json"};
import {parsePoint} from "../lib/sources/narcSoil.mjs";
const ctx={geoId:"municipality:40702",cropId:"maize"};
test("AG-02 · municipality, district and matching name outside Tanahu stay separate",()=>{
  const m=resolveMunicipality(ctx.geoId);
  assert.equal(m.name,"Byas");
  assert.equal(m.facts[1].estimate,4492);
  assert.equal(m.facts[2].low,2627);
  assert.equal(resolveMunicipality("municipality:70301"),null);
  assert.equal(municipalities.length,10);
  assert.equal(assess(ctx).production.record.geoId,"district:tanahu");
});
test("SO-04/05/06 · missing facts and blockers cannot be overridden by demand or pH",()=>{
  for (const crop of crops) {
    const args={...ctx,cropId:crop.id};
    assert.equal(assess(args).assessmentStatus,"insufficient_evidence");
    assert.equal(assess({...args,land:"prohibited"}).assessmentStatus,"not_recommended_under_known_conditions");
    assert.ok(crop.reference.low<crop.reference.high && crop.reference.sourceUrl.startsWith("https://ecocrop.apps.fao.org/"));
  }
  const lab={method:"calcium_chloride",date:"2024-01-01",value:6,unit:"pH",depthCm:10};
  const result=assess({...ctx,lab});
  assert.equal(result.lab.comparableToModel,false);
  assert.equal(result.factors[1].result,"conditional");
  assert.equal(result.assessmentStatus,"insufficient_evidence");
  assert.throws(()=>assess({...ctx,lab:{...lab,unit:"ppm"}}));
  assert.throws(()=>assess({...ctx,demand:100}));
  assert.equal(evaluate([{hard:true,result:"mismatch"},{result:"match",verified:true}]),"not_recommended_under_known_conditions");
});
test("SEC-03 · reject coordinates, unsupported crops, large requests and foreign object fields",async()=>{
  const post=x=>POST(new Request("https://example.org/api/assessment",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(x)}));
  for(const input of [null,[],{...ctx,lat:28},{...ctx,cropId:"wild"},{...ctx,lab:{field:"private"}},{...ctx,geoId:"district:tanahu"}])
    assert.equal((await post(input)).status,400);
  assert.equal((await post("a".repeat(5000))).status,413);
  assert.equal((await post(ctx)).headers.get("cache-control"),"private, no-store");
  assert.equal(GET(new Request("https://example.org/api/soil?point=damauli-public&lon=84")).status,400);
});
test("Regional snapshot · actual mapped labels, calendar and source rows",()=>{
  assert.equal(boardDay(quotes.dateNepali),quotes.referenceDate);
  assert.equal(quotes.items.length,quotes.boardRowCount-quotes.unmapped);
  for(const r of quotes.items) {
    assert.equal(identify(boardFor(quotes.market.id),r.commodity).commodityId,r.commodityId);
    assert.deepEqual(r.rawPrices.map(Number),[r.minimum,r.maximum,r.average]);
    assert.ok(r.minimum<=r.average && r.average<=r.maximum);
  }
});
test("Damauli public query · reparse selected strings, refuse texture inference",()=>{
  const raw=Object.fromEntries(Object.values(model.fields).map(f=>[f.sourceKey,f.raw]));
  const parsed=parsePoint({...raw,coord:model.returned},model.query,model.retrievedAt);
  assert.deepEqual(parsed.fields,model.fields);
  assert.equal(parsed.textureUsable,false);
  assert.deepEqual(model.query,model.returned);
  assert.equal(model.referenceDate,null);
});
