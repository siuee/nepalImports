import { check } from "../domain/values.mjs";

// Selected historical fields transcribed from the two named tables. The release
// ID versions the transcription, not a claim about the source's revision policy.
export const yearbook = {
  sourceId:"np-ag-stats", sourceReleaseId:"np-ag-stats-2080-81-selected-v1",
  source:"Statistical Information on Nepalese Agriculture 2080/81",
  sourceUrl:"https://giwmscdnone.gov.np/media/pdf_upload/Statistical%20Information%20on%20Nepalese%20Agriculture%2C%202080_81_a7s8aj4.pdf",
  referencePeriod:{type:"fiscal_year",labelBS:"2080/81",labelAD:"2023/24"},
  retrievedOn:"2026-12-14",retrievalPrecision:"UTC day",publishedAt:null,
  evidenceType:"official_report",revision:"unknown",verification:"validated",
  validationScope:"Selected fields checked against two renderings of the same report. No independent survey verification.",
  freshness:"historical",availability:"available",
};

const positiveInteger = n => Number.isSafeInteger(n) && n > 0;
export function tradeRow([hsCode,commodityId,name,nepali,quantity,thousands]) {
  check(/^\d{8}$/.test(hsCode) && typeof hsCode === "string" && positiveInteger(quantity) &&
    positiveInteger(thousands) && positiveInteger(thousands*1000),"trade_record");
  return {...yearbook, geoId:"country:NPL", reporter:"NPL",flow:"import",partner:"all",
    sourceLocator:"Table 11.2 · HS " + hsCode, hsCode,hsEdition:null,commodityId,name,nepali,
    rawValue:thousands,rawUnit:"NPR thousand",value:thousands*1000,unit:"NPR",quantity,quantityUnit:"kg",
    qualityFlags:["selected_rows","hs_edition_unconfirmed"],methodVersion:"npr-thousands-v1",
    limitations:["National fiscal record only. No cross-edition comparison or allocation between grouped commodities."]};
}

export const trade = [
  ["07011000","potato-seed","Seed potatoes","बीउ आलु",3715,104],
  ["07019000","potato-other","Other potatoes","अन्य आलु",255289738,6458727],
  ["07020000","tomato","Tomatoes","गोलभेँडा",26219527,670041],
  ["07031000","onion-shallot","Onions and shallots","प्याज र साना प्याज (स्यालट)",51544380,2153633],
  ["07032000","garlic","Garlic","लसुन",17041233,2225288],
].map(row => tradeRow([row[0],row[1]+"-fresh-chilled",...row.slice(2)]));

export function productionRow([cropId,name,nepali,area,productionTonnes,publishedYield]) {
  check(positiveInteger(area) && positiveInteger(productionTonnes) && Number.isFinite(publishedYield) &&
    Math.abs(productionTonnes/area - publishedYield) <= 0.005,"yield_check");
  return {...yearbook, sourceLocator:"Table 1.5 · TANAHU · " + name,geoId:"district:tanahu",
    cropId,name,nepali,area,areaUnit:"ha",areaType:"reported_unspecified",
    production:productionTonnes,productionUnit:"t",publishedYield,yieldUnit:"t/ha",
    qualityFlags:["province_rounding_difference","area_definition_unknown"],
    limitations:["Each district sum exceeds the published Gandaki production subtotal by one tonne. Cause unconfirmed.",
      "No inference about municipal production or attainable field yield."]};
}

export const production = [
  ["maize","Maize","मकै",22195,73243,3.30],
  ["wheat","Wheat","गहुँ",1150,2887,2.51],
].map(productionRow);

export function query(rows,keys,request) {
  const params = new URL(request.url).searchParams;
  for (const [key,value] of params) {
    if (!keys.includes(key) || !(key==="sourceReleaseId"?/^[a-z0-9_-]{1,90}$/:/^[a-zA-Z0-9_:-]{1,64}$/).test(value) || params.getAll(key).length !== 1)
      return Response.json({error:"invalid_filter"},{status:400});
  }
  const data = rows.filter(row => [...params].every(([key,val]) =>
    (key === "periodType" ? row.referencePeriod.type : row[key]) === val));
  const periods = new Map(data.map(row => [JSON.stringify(row.referencePeriod),row.referencePeriod]));
  return Response.json({availability:data.length ? "available" : "unavailable",data,
    referencePeriod:periods.size === 1 ? data[0].referencePeriod : null,
    referencePeriods:[...periods.values()],sources:[...new Set(data.map(row => row.sourceUrl))],
    qualityFlags:data.length ? ["selected_rows"] : ["no_coverage"],
    limitations:["Selected records only. A missing row does not imply zero."]});
}
