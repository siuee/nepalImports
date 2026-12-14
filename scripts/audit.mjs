import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
import { DISTRICTS, PRODUCTS } from "../data/db.js";
import { boards } from "../lib/sources/markets.mjs";
import { registry } from "../lib/sources/registry.mjs";

for (const folder of ["app","components","lib","data","scripts"]) {
  for (const path of readdirSync(folder,{recursive:true})) {
    if (!/\.(jsx?|json|mjs)$/.test(path) || (folder === "scripts" && ["audit.mjs","smoke.mjs"].includes(path))) continue;
    const text = readFileSync(folder + "/" + path,"utf8");
    assert.doesNotMatch(text,/Math\.random|premiumPricesDB|growingGuides|marketData\.json|nepalImportsByHs|tepcForeignTrade|dangerouslySetInnerHTML|\/fixtures?\/|\/tests\//,path);
    assert.doesNotMatch(text,/opportunity score|guaranteed buyers|farm gate price —|394 billion|annualImportNPR|\.multiplier|\.usaPrice|\.indiaPrice|\.auPrice|\.shelf\b|\.score\b|today&apos;s wholesale/i,path);
    if (path.endsWith(".jsx")) assert.doesNotMatch(text,/(?:Rs\.|NPR |USD |रु )\s*\d|[0-9]+(?:[×x] (?:income|value)| billion| crore)/i,path);
  }
}
for (const [rows,keys] of [[DISTRICTS,["id","name","province","slug"]],[PRODUCTS,["id","name","slug","category","nepali","emoji"]]]) {
  assert.equal(new Set(rows.map(r => r.slug)).size,rows.length);
  for (const r of rows) assert.deepEqual(Object.keys(r).sort(),[...keys].sort());
}
for (const b of boards) {
  const source = registry.find(s => s.id === b.sourceId);
  assert.equal(new URL(b.sourceUrl).origin,new URL(source.url).origin);
}
console.log("Public source audit passed. Review new facts separately.");
