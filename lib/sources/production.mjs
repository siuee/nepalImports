import books from "../../data/tanahu-crops.json" with {type:"json"};
import {check} from "../domain/values.mjs";
import {yearbook} from "./yearbook.mjs";

const names={
  maize:"मकै",wheat:"गहुँ",millet:"कोदो",buckwheat:"फापर",barley:"जौ",oilseed:"तेलहन",sugarcane:"उखु",
  potato:"आलु","large-cardamom":"अलैँची",ginger:"अदुवा",garlic:"लसुन",turmeric:"बेसार","dry-chilli":"सुकेको खुर्सानी",
  lentil:"मसुरो",chickpea:"चना","pigeon-pea":"रहर","black-gram":"मास","horse-gram":"गहत",soybean:"भटमास",
  mandarin:"सुन्तला","sweet-orange":"जुनार",lime:"कागती",lemon:"लेमन",mango:"आँप",banana:"केरा",
  guava:"अम्बा",papaya:"मेवा",jackfruit:"कटहर",rice:"धान",cauliflower:"काउली",tomato:"गोलभेँडा",onion:"प्याज",
};
const releases=[
  [yearbook.sourceUrl,"2080/81","2023/24","2026-12-14T13:03:09.103Z","3a8c57b4204236535e86332d430d8baf87fd4e1fe0846291a961043227761880"],
  ["https://giwmscdnone.gov.np/media/pdf_upload/URL%20Stat%20Book%20%202083%2003%2016%20_blzj7t6.pdf","2081/82","2024/25",
    "2026-12-14T13:03:51.117Z","7cc265cf7617036791740a961c7362744851bfe7e66f92c14f4514f6b5ab1996"]
];
export function parseDistrict([cropId,table,page,raw],index) {
  const [sourceUrl,labelBS,labelAD,retrievedAt,rawHash]=releases[index];
  const productive=table.startsWith("6.") || cropId==="large-cardamom";
  check(Object.hasOwn(names,cropId) && Number.isInteger(page) && page>0 && raw.length===(productive?4:3),"crop");
  const numbers=raw.map(v=>{
    check(/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(v),"format");
    const n=Number(v.replaceAll(",",""));
    check(n>0 && n<=Number.MAX_SAFE_INTEGER,"amount");
    return n;
  });
  const [area,production,publishedYield]=numbers.slice(-3);
  check(area<=numbers[0] && Math.abs(production/area-publishedYield)<=0.005,"yield_check");
  const discrepancy=index===0 && table==="1.5";
  const name=cropId==="rice"?"Paddy (all seasons)":cropId[0].toUpperCase()+cropId.slice(1).replaceAll("-"," ");
  return {sourceId:"np-ag-stats",sourceReleaseId:"np-ag-stats-"+rawHash,rawHash,sourceUrl,
    source:"Statistical Information on Nepalese Agriculture "+labelBS,
    sourceLocator:"Table "+table+" · PDF p. "+page+" · "+(table==="7.3"?"TANAHUN":"TANAHU")+" · "+name,
    page,table,raw,cropId,name,nepali:names[cropId],geoId:"district:tanahu",
    area,areaUnit:"ha",areaType:productive?"productive":"reported_unspecified",totalArea:productive?numbers[0]:null,
    production,productionUnit:"t",publishedYield,yieldUnit:"t/ha",referencePeriod:{type:"fiscal_year",labelBS,labelAD},
    fiscalYear:labelBS.replace("/","-"),retrievedAt,publishedAt:null,revision:"unknown",freshness:"historical",
    evidenceType:"official_report",verification:"validated",availability:"available",methodVersion:"tanahu-report-v2",
    validationScope:"Digest-pinned extraction and printed yield check only.",
    qualityFlags:[...productive?[]:["area_definition_unknown"],...discrepancy?["province_rounding_difference"]:[]],
    limitations:["District crop group only. No inference about a municipality, variety or achievable field output.",
      ...discrepancy?["Gandaki district sum exceeds published production subtotal by one tonne. Cause unknown."]:[]]};
}
export const production=books.flatMap(({sha256,rows},i)=>{
  check(sha256===releases[i][4],"digest");
  return rows.filter(([crop])=>crop!=="barley").map(row=>parseDistrict(row,i));
}).sort((a,b)=>b.fiscalYear.localeCompare(a.fiscalYear));
check(new Set(production.map(r=>r.cropId+r.fiscalYear)).size===production.length,"duplicate crop");
