// Damauli coordinates as printed in the DHM station list, distinct from
// the more precise station query. Never infer a result for another point.
import {acquire} from "../lib/sources/http.mjs";
import {parsePoint} from "../lib/sources/narcSoil.mjs";
import {fetchBoard} from "../lib/sources/market.mjs";
import {boards} from "../lib/sources/markets.mjs";
import {createHash} from "node:crypto";

const point={lat:27.97,lon:84.27};
const stationUrl="https://dhm.gov.np/uploads/dhm/climateService/1777360855_cde386661a4216e39437.pdf#page=112";
const sourceUrl="https://soil.narc.gov.np/soil/api/?lat=27.97&lon=84.27";
try {
  const {data,bytes}=await acquire(sourceUrl,{json:true,signal:AbortSignal.timeout(15000)});
  const parsed=parsePoint(data,point,new Date().toISOString());
  console.log("Gandaki model", JSON.stringify({...parsed,stationUrl,sourceUrl,rawHash:createHash("sha256").update(bytes).digest("hex")}));
} catch(e) {console.warn("Gandaki model unavailable",e.code || e.name);}

const board=boards.find(b=>b.market.name==="Kawasoti, Nawalpur");
try {
  const {items,...meta}=await fetchBoard(board);
  console.log("Gandaki board",JSON.stringify({...meta,items:items.filter(r=>r.catalogMatch)}));
} catch(e) {console.warn("Gandaki board unavailable",e.code || e.name);}
