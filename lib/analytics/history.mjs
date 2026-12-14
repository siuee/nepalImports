import {boardFor} from "../sources/markets.mjs";
import {kathmanduDay,validDay,check} from "../domain/values.mjs";
import {configuredStore} from "../prices/snapshotStore.mjs";

export function calendar(month) {
  check(/^20\d\d-\d\d$/.test(month) && validDay(month+"-01") && month <= kathmanduDay().slice(0,7),"month");
  return Array.from({length:31},(_,i) => month+"-"+String(i+1).padStart(2,"0"))
    .filter(day => validDay(day) && day <= kathmanduDay());
}

export function summarize(board,days,commodityId,unit,releases) {
  const seen = new Set(), data = [];
  for (const r of releases) {
    check(r.market.id === board.market.id && days.includes(r.referenceDate) && !seen.has(r.referenceDate)
      && r.quoteStage === "wholesale" && r.currency === "NPR" && r.verification === "validated","series");
    seen.add(r.referenceDate);
    const rows = r.items.filter(i => i.catalogMatch && i.commodityId === commodityId && i.unit === unit);
    check(rows.length <= 1,"ambiguous_variant");
    if (!rows.length) continue;
    const {commodity,average,minimum,maximum,sourceLocator} = rows[0];
    check(Number.isFinite(average) && minimum >= 0 && minimum <= average && average <= maximum,"price");
    data.push({referenceDate:r.referenceDate,commodity,average,minimum,maximum,sourceLocator,
      sourceReleaseId:r.sourceReleaseId,retrievedAt:r.fetchedAt});
  }
  data.sort((a,b)=>a.referenceDate.localeCompare(b.referenceDate));
  const n=data.length, sorted=data.map(r=>r.average).sort((a,b)=>a-b);
  const covered=n>=15;
  return {data,commodityId,unit,market:board.market,currency:"NPR",quoteStage:"wholesale",
    availability:n ? "available":"unavailable",referencePeriod:{start:days[0],end:days.at(-1)},
    observedDays:n,calendarDays:days.length,boardDays:seen.size,covered,
    lowerQuartile:covered?sorted[Math.ceil(n/4)-1]:null,
    statistics:covered ? {median:(sorted[Math.floor((n-1)/2)]+sorted[Math.floor(n/2)])/2,
      low:sorted[0],high:sorted[n-1]} : null,
    qualityFlags:covered ? []:["sparse_history"],sources:[board.sourceUrl],methodVersion:"monthly-daily-averages-v2",
    limitations:["Daily published wholesale averages. Calendar gaps stay missing. No seasonal or buyer inference."]};
}

export async function history(request,store=configuredStore()) {
  const p=new URL(request.url).searchParams;
  const board=boardFor(p.get("market")), id=p.get("commodityId"), unit=p.get("unit");
  let days;
  try {
    check(p.size===4 && board && id && /^[a-z][a-z0-9-]{1,65}$/.test(id) &&
      ["kg","piece","dozen","bundle","litre"].includes(unit),"filters");
    days=calendar(p.get("month"));
  } catch {return Response.json({error:"invalid_filter"},{status:400});}
  try {
    const values=await store.history(board,days);
    return Response.json(summarize(board,days,id,unit,values),{headers:{"Cache-Control":"public, s-maxage=900"}});
  } catch { return Response.json({availability:"unavailable",error:"history_unavailable"},{status:503}); }
}
