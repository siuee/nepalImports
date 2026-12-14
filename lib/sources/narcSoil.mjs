import {check,decimal} from "../domain/values.mjs";
import {acquire} from "./http.mjs";

const variables = {ph:"", organic_matter:"%",total_nitrogen:"%",p2o5:"kg/ha",potassium:"kg/ha",
  boron:"ppm",zinc:"ppm",sand:"%",slit:"%",clay:"%"};

function field(raw,sourceKey,unit) {
  const record = {sourceKey,unit:unit || "pH",value:null,raw:null};
  if (typeof raw !== "string" || !raw.trim() || /^(NA|N\/A|-)$/i.test(raw.trim()))
    return {...record,reason:"missing"};
  const match = raw.trim().match(/^(\d+(?:\.\d+)?)\s*(%|kg\/ha|ppm)?$/);
  if (!match || (match[2] ?? "") !== unit) return {...record,reason:"format_or_unit"};
  const value = decimal(match[1]);
  if (value == null || (unit === "%" && value > 100) || (sourceKey === "ph" && value > 14))
    return {...record,reason:"range"};
  return {...record,value,raw};
}

function bounds({lat,lon}) {
  // Coarse sanity check only. A verified boundary check is additionally
  // required before accepting a user location.
  check(Number.isFinite(lat) && Number.isFinite(lon) && lat >= 26 && lat <= 31 &&
    lon >= 80 && lon <= 89, "coordinates");
}

export function parsePoint(data,point,retrievedAt) {
  bounds(point);
  const returned = {lat:data?.coord?.lat,lon:data?.coord?.lon};
  bounds(returned);
  check(Math.abs(point.lat-returned.lat) <= 0.00051 &&
    Math.abs(point.lon-returned.lon) <= 0.00051, "point_mismatch");
  check(typeof retrievedAt === "string" && Number.isFinite(Date.parse(retrievedAt)),"retrieval");
  const fields = {};
  for (const [key,unit] of Object.entries(variables)) {
    const sourceKey = key === "slit" && !Object.hasOwn(data,key) ? "silt" : key;
    fields[key === "slit" ? "silt" : key] = field(data[sourceKey],sourceKey,unit);
  }
  const texture = [fields.sand,fields.silt,fields.clay];
  const complete = texture.every(r => r.value !== null);
  const consistent = complete && Math.abs(texture.reduce((s,r) => s+r.value,0)-100) <= 0.021;
  const qualityFlags = ["model_date_unknown","depth_unknown","resolution_unknown"];
  if (!consistent) qualityFlags.push(complete ? "texture_total_mismatch" : "incomplete_texture");
  const any = Object.values(fields).some(f => f.value !== null);
  return {sourceId:"np-narc-soil",sourceUrl:"https://soil.narc.gov.np/soil/soilapidoc/",
    availability:any ? "available" : "unavailable",evidenceType:"modeled_estimate",
    verification:"pending",referenceDate:null,retrievedAt,query:point,returned,fields,qualityFlags,
    textureUsable:consistent,limitations:["Model output only. Total nitrogen is not immediately available nitrogen.",
      "Phosphate is reported as P2O5. Potassium basis is unconfirmed. No fertilizer advice."]};
}

// Restricted to the public demonstration. No user coordinates accepted or logged.
export async function checkDemo(transport=fetch) {
  const point = {lat:28.5737,lon:80.8068};
  const res = await acquire("https://soil.narc.gov.np/soil/api/?lat=28.5737&lon=80.8068",{json:true,transport});
  return parsePoint(res.data,point,new Date().toISOString());
}
