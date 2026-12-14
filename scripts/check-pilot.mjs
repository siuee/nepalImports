// Opt-in, read-only. Only public reference locations and published trade tables.
import {load} from "cheerio";
import {execFileSync} from "node:child_process";
import {fetchBoard} from "../lib/sources/market.mjs";
import {boards} from "../lib/sources/markets.mjs";
import {acquire} from "../lib/sources/http.mjs";
import {publicPoint,climateUrl,climateSummary,soilUrl,station} from "../lib/sources/damauli.mjs";
import {parsePoint} from "../lib/sources/narcSoil.mjs";
import {createHash} from "node:crypto";
import books from "../data/customs.json" with {type:"json"};

async function observe(name,fn) {
  try { console.log("pilot",name,JSON.stringify(await fn())); }
  catch (e) {console.warn("pilot",name,"unavailable",String(e.code || e.cause?.code || e.name).replace(/[^\w]/g,"").slice(0,40));}
}
await observe("soil",async()=>{
  const {data,bytes}=await acquire(soilUrl,{json:true,signal:AbortSignal.timeout(15000)});
  console.log("pilot shape",JSON.stringify([Object.keys(data).slice(0,20),data?.coord]).slice(0,400));
  return {...parsePoint(data,station,new Date().toISOString()),sourceUrl:soilUrl,rawHash:createHash("sha256").update(bytes).digest("hex")};
});
await observe("pokhara",async()=>{
  const board=boards.find(b=>b.market.name==="Pokhara, Kaski");
  const {items, ...header}=await fetchBoard(board,async (url,init)=>{
    const res=await fetch(url,init);
    if(res.ok && Number(res.headers.get("content-length"))<2000000){
      const $=load(await res.clone().text());
      const rows=$("table.cols-5 tbody tr").toArray().map(el=>$(el).find("td").toArray().map(td=>$(td).text().trim()));
      const rejected=rows.filter(([,u,min,max,avg])=>Number(avg)>Number(max)||Number(avg)<Number(min));
      console.log("pilot range check",JSON.stringify(rejected.slice(0,3)).slice(0,400));
    }
    return res;
  });
  return {...header,items:items.filter(i=>i.catalogMatch)};
});
await observe("climate",async()=>{
  const {data}=await acquire(climateUrl,{json:true,signal:AbortSignal.timeout(30000)});
  return {...climateSummary(data),retrievedAt:new Date().toISOString()};
});
await observe("nso",async()=>{
  const {data}=await acquire("https://data.nsonepal.gov.np/dataset/3-agriculture-census-2021_municipality-level-statistical-tables-english-xlsx",{signal:AbortSignal.timeout(20000)});
  return load(data)("a[href]").toArray().map(a=>a.attribs.href).filter(l=>/xlsx|resource\//i.test(l)).slice(0,12);
});
await observe("census",async()=>{
  const {data}=await acquire("https://www.agricensusnepal.gov.np/",{signal:AbortSignal.timeout(18000)});
  const $=load(data);
  return $("a[href]").toArray().filter(a=>/municip|local|gandaki|xlsx|स्थानीय|गण्डकी|report/i.test($(a).text()+" "+a.attribs.href)).map(a=>[a.attribs.href,$(a).text().trim().slice(0,60)]).slice(0,15);
});
if (process.env.SKIP_BOOKS !== "1") for (const book of books) {
  await observe("workbook",async()=>{
    const result=JSON.parse(execFileSync("python3",["scripts/check-workbooks.py",book.url,"--pilot"],{timeout:55000}));
    if(result.sha256!==book.sha256) return {error:result.error||"revision"};
    for (const [name,sheet] of Object.entries(result.inspection)) {
      console.log("pilotSheet",result.sha256,name,JSON.stringify({...sheet,sample:undefined,header:sheet.header.slice(0,3)}));
      for (const row of sheet.sample) console.log("pilotRow",result.sha256,name,JSON.stringify(row));
    }
    return result.sheets;
  });
}
