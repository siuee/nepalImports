import books from "../../data/trade-releases.json" with {type:"json"};
import historical from "../../data/trade-history.json" with {type:"json"};
import dictionary from "../../data/hs-selection.json" with {type:"json"};
import {periodOf} from "./customsRecords.mjs";
import {check} from "../domain/values.mjs";

function number(s) {
  check(typeof s==="string" && /^\d{1,14}(\.\d{1,22})?(E-[1-9])?$/.test(s) && Number.isFinite(Number(s)), "decimal");
  return Number(s);
}

function extract(sheet,name,isPartner) {
  check(sheet.sample.length < 150, "truncated");
  const positions = new Set();
  return sheet.sample.flatMap(row=>{
    const key=Object.keys(row).find(k=>/^A[1-9]\d*$/.test(k));
    check(key,"hs_cell");
    const line=key.slice(1), cell=letter=>row[letter+line];
    check(Number(line)>3 && Number(line)<sheet.rows && !positions.has(line),"row");
    positions.add(line);
    const hsCode=cell("A");
    check(typeof hsCode==="string" && /^\d{8}$/.test(hsCode),"hs");
    if (!Object.hasOwn(dictionary,hsCode)) return [];
    const [commodityId,label,nepali,form,description]=dictionary[hsCode];
    const partner=isPartner ? cell("C") : "all";
    check(cell("B")===description && cell(isPartner?"D":"C")==="Kg","product");
    check(typeof partner==="string" && /^[\p{L} ,.'()&-]{1,80}$/u.test(partner) &&
      (!isPartner || !/^(total|all|world)$/i.test(partner.trim())),"partner");
    const rawQuantity=cell(isPartner?"E":"D"), rawValue=cell(isPartner?"F":"E");
    const quantity=number(rawQuantity),value=Math.round(number(rawValue)*1000);
    check(Number.isSafeInteger(value),"money");
    return [{hsCode,commodityId,name:label,nepali,form,description,partner,
      rawQuantity,quantity,quantityUnit:"kg",rawValue,rawUnit:"NPR thousand",value,unit:"NPR",
      sourceLocator:name+"!A"+line+":"+(isPartner?"F":"E")+line}];
  });
}

export function parseBook(book) {
  const {url,sha256,inspection,retrievedAt}=book;
  check(/^https:\/\/giwmscdnone\.gov\.np\/media\/files\/[^/?#]+\.xlsx$/.test(url) &&
    /^[a-f0-9]{64}$/.test(sha256) && new Date(retrievedAt).toISOString()===retrievedAt,"release");
  const title=inspection["5_Imports_By_Commodity"].header[0].C1;
  const referencePeriod=periodOf(title);
  return ["import","export"].flatMap(flow=>{
    const incoming=flow==="import";
    const group=incoming?"Imports":"Exports";
    const totalName=(incoming?"5":"7")+"_"+group+"_By_Commodity";
    const detailName=(incoming?"4":"6")+"_"+group+"_By_Commodity_Partner";
    const a=inspection[totalName], b=inspection[detailName];
    for (const table of [a,b]) {
      const [period,units,h]=table.header;
      check(period.C1===title && (incoming ? units.E2==="(Import Value and Imports Revenue are in Rs. Thousands)" :
        units[table===a?"D2":"E2"]==="(Exports Value are in Rs. Thousands)"),"period_or_unit");
      check(h.A3==="HSCode" && h.B3==="Description" && (table===a ?
        h.C3==="Unit" && h.D3==="Quantity" && h.E3===group+"_Value" :
        h.C3==="Partner Countries" && h.D3==="Unit" && h.E3==="Quantity" && h.F3===group+"_Value"),"schema");
      check(table.last["B"+table.rows]==="Total","end");
    }
    const grand=a.last["E"+a.rows];
    check(number(grand)>0 && grand===b.last["F"+b.rows],"sheet_total");
    const totals=extract(a,totalName,false), parts=extract(b,detailName,true);
    const codes=new Set(totals.map(r=>r.hsCode));
    check(totals.length>0 && codes.size===totals.length && parts.every(p=>codes.has(p.hsCode)),"scope");
    return totals.map(row=>{
      const partners=parts.filter(p=>p.hsCode===row.hsCode);
      check(partners.length>0 && partners.length===new Set(partners.map(p=>p.partner)).size,"coverage");
      const sum=key=>partners.reduce((s,p)=>s+Number(p[key]),0);
      check(Math.abs(sum("quantity")-row.quantity)<0.000001 &&
        Math.abs(sum("rawValue")-Number(row.rawValue))<0.00001,"partners");
      const denom=Number(row.rawValue);
      check(denom<=Number(grand),"national_total");
      const shares=partners.map(p=>denom>0?Number(p.rawValue)/denom:null);
      return {...row,sourceId:"np-customs",sourceUrl:url,source:"Nepal Department of Customs",rawHash:sha256,
        sourceReleaseId:"np-customs-"+sha256,referencePeriod,sourcePeriodLabel:title,retrievedAt,publishedAt:null,
        hsEdition:null,flow,geoId:"country:NPL",reporter:"NPL",verification:"validated",availability:"available",
        evidenceType:"official_report",revision:"unknown",methodVersion:"hs-selection-v1",
        partners:partners.map((p,i)=>({...p,valueShare:shares[i]})),
        denominator:{scope:"all_goods",flow,rawValue:grand,rawUnit:"NPR thousand",sourceLocator:totalName+"!E"+a.rows},
        shareOfFlowValue:denom/Number(grand),
        hhi:denom>0?shares.reduce((sum,v)=>sum+v*v,0):null,
        declaredNprPerKg:row.quantity>0?denom*1000/row.quantity:null,
        qualityFlags:["selection_only","hs_edition_unconfirmed"],
        limitations:["Reported kg. Net weight definition unconfirmed. Customs value per reported kilogram is not a selling price."]};
    });
  });
}

export const approved=[books[0],...historical,books[1]];
check(books.length===2 && historical.length===4,"release_manifest");
export const records=approved.flatMap(parseBook);
check(new Set(records.map(r=>[r.referencePeriod.labelBS,r.referencePeriod.months,r.flow,r.hsCode].join("/"))).size===records.length,"duplicate_release");
