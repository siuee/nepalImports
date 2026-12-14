import {test} from "node:test";
import assert from "node:assert/strict";
import {weekly} from "../lib/sources/weekly.mjs";
import {annualListing,bulletinListing} from "../lib/sources/publications.mjs";

test("DHM issue, observation and upload dates are separate. Reject invalid links and future dates",()=>{
  const fixture=`<table><thead><tr><th>S.No.</th><th>Title</th><th>Uploaded on</th><th>Size</th><th>Downloads</th></tr></thead>
    <tbody><tr><td>1</td><td>साप्ताहिक कृषि-मौसम बुलेटिन- २०८३-०८-२४</td><td>2026-12-11 03:56:49</td><td>1,022.22 KB</td>
    <td><a onclick="showPDF('${weekly.sourceUrl}', 1, event)">View PDF</a></td></tr></tbody></table>`;
  assert.equal(bulletinListing(fixture,"2026-12-11")[0].issueDate,"2026-12-10");
  assert.equal(weekly.referencePeriod.start,"2026-12-04");
  assert.equal(weekly.data[0].rainfallMm,0);
  assert.equal(weekly.activeAdvisory,null);
  assert.throws(()=>bulletinListing(fixture,"2026-12-10"));
  assert.throws(()=>bulletinListing(fixture.replace("dhm.gov.np","untrusted.invalid")));
  assert.throws(()=>bulletinListing(fixture.replace("event)","event);alert()")));
});
test("Ministry discovery checks fiscal labels, host and collisions",()=>{
  const fixture='<a href="/content/500/report/">Statistics Information on Nepalese Agriculture 2081/82</a>';
  assert.equal(annualListing(fixture)[0].year,2081);
  for(const bad of ["",fixture.replace("/82","/83"),fixture.replace("/content","https://other.invalid/content"),fixture+fixture.replace("500","505")])
    assert.throws(()=>annualListing(bad));
});
