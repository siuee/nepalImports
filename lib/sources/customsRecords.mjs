import extracts from "../../data/customs.json" with {type:"json"};
import { check } from "../domain/values.mjs";

const partnerSheet = "4_Imports_By_Commodity_Partner";
const totalSheet = "5_Imports_By_Commodity";
const hsCode = "07031000";
const name = "Onions and shallots, fresh or chilled";

function column(row,key) {
  const pos = Object.keys(row).find(k => /^A[1-9]\d*$/.test(k));
  check(pos && row[pos] === hsCode && row["B"+pos.slice(1)] === name,"commodity");
  return row[key+pos.slice(1)];
}

function readRow(row,partner) {
  const label = partner ? column(row,"C") : "all";
  const qty = column(row,partner ? "E" : "D");
  const rawValue = column(row,partner ? "F" : "E");
  check(column(row,partner ? "D" : "C") === "Kg" && /^\d+$/.test(qty) && Number.isSafeInteger(Number(qty)), "quantity");
  check(typeof rawValue === "string" && /^\d+(\.\d+)?$/.test(rawValue) &&
    Number.isSafeInteger(Math.round(Number(rawValue)*1000)), "value");
  check(typeof label === "string" && /^[\p{L} ,.'-]{1,70}$/u.test(label) && (!partner || !/^(total|all|world)$/i.test(label)), "partner");
  const rowNo = Object.keys(row).find(k => /^A\d+$/.test(k)).slice(1);
  return {partner:label,quantity:Number(qty),quantityUnit:"kg",rawValue,rawUnit:"NPR thousand",
    value:Math.round(Number(rawValue)*1000),unit:"NPR",
    sourceLocator:(partner ? partnerSheet : totalSheet) + "!A" + rowNo + ":" + (partner ? "F" : "E") + rowNo};
}

// The format is deliberately narrow. A new fiscal scope needs an explicit review.
export function periodOf(title) {
  const clean = title.replace(/\s+/g," ").trim();
  if (clean === "Based on First Four Month (Shrawan-Kartik) of FY 2083/84 (Mid July 2026 to Mid November 2026)")
    return {type:"fiscal_ytd",labelBS:"2083/84",window:"Shrawan–Kartik",months:4};
  if (clean === "Based on Annual data (Shrawan-Asar) of FY 2082/83 (Mid July 2025 to Mid July 2026)")
    return {type:"fiscal_year",labelBS:"2082/83",window:"Shrawan–Asar",months:12};
  const windows=[
    ["Based on First Month (Shrawan) of FY 2083/84 (Mid July 2026 to Mid August 2026)","2083/84","Shrawan",1],
    ["Based on First Two Months (Shrawan-Bhadra) of FY 2083/84 (Mid July 2026 to Mid September 2026)","2083/84","Shrawan–Bhadra",2],
    ["Based on First Three Month (Shrawan-Asoj) of FY 2083/84 (Mid July 2026 to Mid October 2026)","2083/84","Shrawan–Asoj",3],
    ["Based on First Four Months (Shrawan-Kartik) of FY 2082/83 (Mid July 2025 to Mid November 2025)","2082/83","Shrawan–Kartik",4],
  ];
  for (const [title,labelBS,window,months] of windows) {
    if(clean===title) return {type:"fiscal_ytd",labelBS,window,months};
  }
  throw Error("unreviewed_period");
}

export function reviewedRecord(extract) {
  const {url,sha256,inspection,retrievedAt} = extract;
  check(/^https:\/\/giwmscdnone\.gov\.np\/media\/files\/[^/?#]+\.xlsx$/.test(url) &&
    /^[a-f0-9]{64}$/.test(sha256) && new Date(retrievedAt).toISOString() === retrievedAt,"source");
  const a = inspection[totalSheet], b = inspection[partnerSheet];
  check(a.header[0].C1 === b.header[0].C1,"scope");
  const referencePeriod = periodOf(a.header[0].C1);
  for (const sheet of [a,b]) {
    const h = sheet.header[2];
    check(sheet.header[1].E2 === "(Import Value and Imports Revenue are in Rs. Thousands)" &&
      h.A3 === "HSCode" && h.B3 === "Description" &&
      (sheet === a ? h.C3 === "Unit" && h.D3 === "Quantity" && h.E3 === "Imports_Value" :
        h.C3 === "Partner Countries" && h.D3 === "Unit" && h.E3 === "Quantity" && h.F3 === "Imports_Value"),"headers");
    check(sheet.last["B"+sheet.rows] === "Total","total");
  }
  const grand = a.last["E"+a.rows];
  check(Number(grand)>0 && Number.isFinite(Number(grand)) && grand === b.last["F"+b.rows],"table_totals");
  check(a.sample.length === 1 && b.sample.length > 0 && b.sample.length < 6,"coverage");
  const row = readRow(a.sample[0],false);
  const partners = b.sample.map(r => readRow(r,true));
  check(new Set(partners.map(r => r.partner)).size === partners.length,"duplicate");
  check(row.quantity === partners.reduce((s,r) => s+r.quantity,0),"partner_mass");
  const valueSum = partners.reduce((s,r) => s+Number(r.rawValue),0);
  check(Math.abs(valueSum-Number(row.rawValue)) < 0.00001,"partner_value");
  return {...row,sourceId:"np-customs",source:"Nepal Department of Customs",sourceUrl:url,
    sourceReleaseId:"np-customs-"+sha256,rawHash:sha256,retrievedAt,publishedAt:null,referencePeriod,
    sourcePeriodLabel:a.header[0].C1,revision:"unknown",flow:"import",reporter:"NPL",geoId:"country:NPL",
    hsCode,hsEdition:null,name,commodityId:"onion-shallot-fresh-chilled",partners,
    verification:"validated",evidenceType:"official_report",availability:"available",
    qualityFlags:["selected_group","hs_edition_unconfirmed"],methodVersion:"customs-partners-v1",
    limitations:["Rounded to whole NPR. Combined product group. Periods of unequal length are not growth comparisons."]};
}

export const customsRecords = extracts.map(reviewedRecord);
check(new Set(customsRecords.map(r => r.referencePeriod.labelBS)).size === customsRecords.length,"revision");
