import {screenMaize} from "../domain/maize.mjs";
import {crops} from "../domain/crops.mjs";
import {resolveMunicipality,censusSource} from "../sources/tanahu.mjs";
import {production} from "../sources/production.mjs";
import {check,kathmanduDay,validDay} from "../domain/values.mjs";

export const choices={
  drainage:["unknown","well","poor","variable"],
  water:["unknown","rainfed","seasonal","year_round"],
  season:["unknown","monsoon","winter","spring"],
  purpose:["research","household","market","processing"],
  land:["unknown","permitted","prohibited"],
};
const plain=x=>x!==null && typeof x==="object" && !Array.isArray(x);
const prose={
  research:["Check local trials for this variety and planting window.","यो जात र सिजनको स्थानीय परीक्षण खोज्नुहोस्।"],
  market:["Ask buyers for monthly quantities, accepted grades and rejection records.","खरिदकर्तासँग मासिक परिमाण र गुणस्तरका मापदण्ड माग्नुहोस्।"],
  household:["Check planting dates, water access and storage for household use.","घरायसी प्रयोगका लागि रोप्ने समय, पानी र भण्डारण जाँच्नुहोस्।"],
  processing:["Confirm the required input form and measure usable output in a trial batch.","कच्चा पदार्थको स्वरूप र प्रशोधनपछिको तौल जाँच्नुहोस्।"]
};

export function evaluate(factors) {
  if (factors.some(f=>f.hard && f.result==="mismatch")) return "not_recommended_under_known_conditions";
  if (!factors.length || factors.some(f=>f.critical && (f.result==="unknown" || !f.verified))) return "insufficient_evidence";
  return factors.every(f=>f.result==="match" && f.verified)?"candidate":"conditional";
}
export function assess(input) {
  check(plain(input) && Object.keys(input).every(k=>["geoId","cropId","lab","areaHa","varietyId","elevationM","zone",...Object.keys(choices)].includes(k)),"fields");
  const location=resolveMunicipality(input.geoId);
  const crop=crops.find(c=>c.id===input.cropId);
  check(crop && location,"location_or_crop");
  const ctx={};
  for(const [key,options] of Object.entries(choices)) {
    const v=input[key]===undefined?options[0]:input[key];
    check(options.includes(v),"choice");
    ctx[key]=v;
  }
  if (input.areaHa!==undefined) check(Number.isFinite(input.areaHa)&&input.areaHa>0&&input.areaHa<=1e6,"area");
  const hasScreen=["varietyId","zone","elevationM"].some(k=>Object.hasOwn(input,k));
  check(!hasScreen || crop.id==="maize","maize_only");
  const domain=hasScreen?screenMaize(input,ctx.season):null;
  const lab=input.lab;
  if (lab!==undefined) {
    check(plain(lab) && Object.keys(lab).every(k=>["value","unit","depthCm","date","method"].includes(k)) &&
      lab.unit==="pH" && Number.isFinite(lab.value) && lab.value>=0 && lab.value<=14 &&
      ["water","calcium_chloride","other","unknown"].includes(lab.method) &&
      validDay(lab.date) && lab.date<=kathmanduDay() &&
      Number.isFinite(lab.depthCm) && lab.depthCm>0 && lab.depthCm<=500,"lab");
  }
  const rule=crop.reference, prohibited=ctx.land==="prohibited";
  const phBand=!lab || !rule.method || lab.method!==rule.method?null:
    lab.value>=rule.low && lab.value<=rule.high ? "inside_reference_interval":"outside_reference_interval";
  const factors=[
    {name:"land",hard:true,critical:true,result:prohibited?"mismatch":ctx.land==="unknown"?"unknown":"conditional",
      verified:false,reason:prohibited?"You reported that cultivation is prohibited. Do not plant here.":"Confirm land-use permission."},
    {name:"soil_ph",critical:true,verified:false,result:lab?"conditional":"unknown",phBand,
      reason:lab?"Lab method compatibility is unconfirmed. Compare only with a matching local interpretation.":"Obtain a representative soil test with depth and method."},
    {name:"drainage",critical:true,verified:false,result:ctx.drainage==="unknown"?"unknown":
      ctx.drainage===rule.drainage?"conditional":"mismatch",
      reason:"Compare your drainage observation with the global reference and check local water management."},
    {name:"water",critical:true,verified:false,result:ctx.water==="unknown"?"unknown":"conditional",
      reason:ctx.water==="rainfed"?"Verify water during dry spells before relying on rainfall.":"Confirm water availability throughout the growing period."},
    {name:"season_variety",critical:true,verified:false,result:"unknown",
      reason:ctx.season==="unknown"?"Select a season and check the local crop calendar.":"Confirm a locally tested variety, planting window and temperature limits."},
  ];
  if(domain) factors.push({name:"variety_domain",result:domain.result,critical:true,verified:false,
    requirementId:domain.variety.id,reason:domain.result==="mismatch"?
      "Reported conditions fall outside the listed domain. Check another variety with an extension officer.":
      "Check the named variety against local trials. The published domain alone cannot establish suitability."});
  const missing=factors.filter(f=>f.critical && !f.verified).map(f=>f.name);
  const district=production.find(p=>p.cropId===crop.id);
  return {geoId:location.geoId,cropId:crop.id,rule,domain,context:ctx,assessmentStatus:evaluate(factors),factors,
    lab:lab?{...lab,evidenceType:"user_reported",comparableToModel:false}:null,
    coverage:{required:factors.length,usable:factors.length-missing.length,missing},
    production:district?{status:"documented_local_production",scope:"district:tanahu",record:district}:null,
    action:prohibited?["Stop until legal permission is established.","खेती गर्न अनुमति नभएसम्म रोक्नुहोस्।"]:prose[ctx.purpose],
    availability:"partial",methodVersion:"field-check-v2",referencePeriod:null,
    sources:[censusSource.sourceUrl,rule.sourceUrl,...(domain?[domain.sourceUrl]:[]),...(district?[district.sourceUrl]:[])],
    qualityFlags:["no_local_rule_review","no_field_model"],limitations:["Global screening references only. No field recommendation or financial forecast."]};
}
