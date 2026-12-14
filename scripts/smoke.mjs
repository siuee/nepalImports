import {municipalities} from "../lib/sources/tanahu.mjs";
// Run against the just-built app on a local port. No authenticated requests.
import {spawn} from "node:child_process";
import {setTimeout as wait} from "node:timers/promises";
import assert from "node:assert/strict";
import {DISTRICTS,PRODUCTS} from "../data/db.js";

const port = 31978;
const origin = "http://127.0.0.1:"+port;
const server = spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",String(port)],
  {windowsHide:true,stdio:"inherit",env:{...process.env,UPSTASH_REDIS_REST_URL:"",UPSTASH_REDIS_REST_TOKEN:"",CRON_SECRET:""}});
try {
  for (let i=0;i<80;i++) {
    assert.equal(server.exitCode,null);
    if (await fetch(origin).then(r => r.ok,() => false)) break;
    await wait(250);
  }
  const routes = ["/","/trade","/methodology","/data-sources",...municipalities.map(m=>"/municipalities/"+m.code),...DISTRICTS.map(r=>"/districts/"+r.slug),...PRODUCTS.map(r=>"/products/"+r.slug)];
  for (const path of routes) {
    const res = await fetch(origin+path);
    assert.equal(res.status,200,path);
    const html = await res.text();
    assert.doesNotMatch(html,/394 billion|Opportunity Score|indefinite shelf|25x average|Import Bill|World Bank mock|Live Data|\uFFFD/i,path);
    if (path === "/municipalities/40702") {
      assert.match(html,/4,492/);
      assert.match(html,/10,958/);
    }
    if (path === "/") assert.match(html,/07031000/);
    if (path === "/districts/tanahu") assert.match(html,/73,243/);
  }
  const checks = [["/api/evidence?topic=onion&lang=ne",200],["/api/evidence?topic=profit&lang=en",200],["/api/municipalities?geoId=municipality:40702",200],["/api/soil?point=damauli-public",200],["/api/soil?lat=1",400],["/api/climate?station=0817",200],["/municipalities/70301",404],["/api/prices/history",400],["/sitemap.xml",200],["/api/data-status",200],["/api/cron/refresh-prices",401],
    ["/api/prices?source=invalid",400],["/api/live/ampis?market=no",400],["/api/live/weather?id=constructor",400],
    ["/products/constructor",404],["/districts/bad-id",404],["/api/production?geoId=district:tanahu",200]];
  for (const [path,expected] of checks) assert.equal((await fetch(origin+path)).status,expected,path);
  const maize=await (await fetch(origin+"/api/trade?flow=import&hsCode=10059000")).json();
  assert.equal(maize.data.length,6);
  const screening=await fetch(origin+"/api/assessment",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({geoId:"municipality:40702",cropId:"maize"})});
  assert.equal((await screening.json()).assessmentStatus,"insufficient_evidence");
  const old = await (await fetch(origin+"/api/premium-prices")).json();
  assert.equal(old.availability,"unavailable");
  const row = await (await fetch(origin+"/api/trade?hsCode=07031000")).json();
  assert.equal(row.data[0].quantity,51544380);
  assert.equal(row.data.find(r => r.referencePeriod.type === "fiscal_ytd").quantity,64535180);
  console.log(routes.length+" pages and "+(checks.length+4)+" additional route checks passed");
} finally {server.kill();}
