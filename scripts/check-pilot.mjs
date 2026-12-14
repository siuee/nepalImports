// Opt-in, read-only. Only public reference locations and published trade tables.
import {load} from "cheerio";
import {execFileSync} from "node:child_process";
import {fetchBoard} from "../lib/sources/market.mjs";
import {boards} from "../lib/sources/markets.mjs";
import {acquire} from "../lib/sources/http.mjs";
import {publicPoint,climateUrl} from "../lib/sources/damauli.mjs";
import books from "../data/customs.json" with {type:"json"};

async function observe(name,fn) {
  try { console.log("pilot",name,JSON.stringify(await fn())); }
  catch (e) {console.warn("pilot",name,"unavailable",String(e.code || e.name).replace(/[^\w]/g,"").slice(0,40));}
}
await observe("soil",()=>publicPoint());
await observe("pokhara",async()=>{
  const {items, ...header}=await fetchBoard(boards.find(b=>b.market.name==="Pokhara, Kaski"));
  return {...header,items:items.filter(i=>i.catalogMatch)};
});
await observe("climate",async()=>{
  const {data}=await acquire(climateUrl,{json:true,signal:AbortSignal.timeout(30000)});
  const {daily,...meta}=data;
  return {...meta,days:daily.time.length,first:daily.time[0],last:daily.time.at(-1)};
});
await observe("nso",async()=>{
  const {data}=await acquire("https://data.nsonepal.gov.np/dataset/3-agriculture-census-2021_municipality-level-statistical-tables-english-xlsx",{signal:AbortSignal.timeout(20000)});
  return load(data)("a[href]").toArray().map(a=>a.attribs.href).filter(l=>/xlsx|resource\//i.test(l)).slice(0,12);
});
for (const book of books) {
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
