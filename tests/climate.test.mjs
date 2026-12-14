import {test} from "node:test";
import assert from "node:assert/strict";
import {climateSummary} from "../lib/sources/damauli.mjs";

test("Damauli · full years, leap days, units and grid must all match",()=>{
  const time=Array.from({length:10958},(_,i)=>new Date(Date.UTC(1991,0,i+1)).toISOString().slice(0,10));
  const x={latitude:28,longitude:84.25,timezone:"Asia/Kathmandu",
    daily_units:{time:"iso8601",temperature_2m_mean:"°C",precipitation_sum:"mm"},
    daily:{time,temperature_2m_mean:time.map(()=>10),precipitation_sum:time.map(()=>1)}};
  assert.equal(climateSummary(x).months[1].days,848);
  assert.equal(climateSummary(x).months[0].meanPrecipitationMm,31);
  assert.throws(()=>climateSummary({...x,latitude:27}));
  x.daily.precipitation_sum[500]=null;
  assert.throws(()=>climateSummary(x));
  x.daily.precipitation_sum[500]=1;
  time[0]=time[1];
  assert.throws(()=>climateSummary(x));
});
