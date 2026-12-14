import {test} from "node:test";
import assert from "node:assert/strict";
import {production,parseDistrict} from "../lib/sources/production.mjs";
import books from "../data/tanahu-crops.json" with {type:"json"};
import {GET} from "../app/api/production/route.js";

test("AG-01 · both reported barley yields fail, productive area and units stay distinct",()=>{
  assert.equal(production.length,61);
  for (const [i,b] of books.entries()) assert.throws(()=>parseDistrict(b.rows.find(r=>r[0]==="barley"),i),/yield_check/);
  assert.throws(()=>parseDistrict(["maize","1.5",24,["0","0","0"]],1));
  const fruit=production.find(r=>r.cropId==="mandarin");
  assert.deepEqual([fruit.totalArea,fruit.area,fruit.production,fruit.publishedYield],[1657,960,11539,12.02]);
  assert.ok(production.every(r=>r.page && r.rawHash && r.productionUnit==="t" && r.areaUnit==="ha"));
});
test("AG-02 · fiscal filters retain district scope, isolate the historical reference year",async()=>{
  const get=q=>GET(new Request("https://example.org/?"+q)).json();
  assert.deepEqual((await get("cropId=maize")).data.map(r=>r.production),[73244,73243]);
  assert.equal((await get("cropId=onion&fiscalYear=2080-81")).data[0].area,25);
  assert.equal((await get("geoId=municipality:40702")).availability,"unavailable");
  assert.equal((await get("cropId=rice&fiscalYear=2080-81")).availability,"unavailable");
});
