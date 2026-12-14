// Compare published descriptions. Unknown underlying grades are still a limitation.
export function compareQuotes(first,second) {
  const valid=r=>r?.sourceId==="np-ampis" && r.market?.id && r.referenceDate && r.sourceReleaseId &&
    r.verification==="validated" && r.quoteStage==="wholesale" && r.currency==="NPR" && Array.isArray(r.items);
  if(!valid(first) || !valid(second) || first.referenceDate!==second.referenceDate || first.market.id===second.market.id) return [];
  const index=r=>{
    const map=new Map();
    for (const item of r.items) {
      if (!item.catalogMatch || !item.commodityId || !item.unit || !item.commodity || !item.sourceLocator ||
        ![item.minimum,item.average,item.maximum].every(Number.isFinite) ||
        item.minimum<0 || item.minimum>item.average || item.maximum<item.average) continue;
      const key=JSON.stringify([item.commodityId,item.commodity,item.unit]);
      map.set(key,map.has(key)?null:item);
    }
    return map;
  };
  const right=index(second),result=[];
  for(const [key,left] of index(first)) {
    const other=right.get(key);
    if(left && other) result.push({left,other,difference:Number((left.average-other.average).toFixed(4))});
  }
  return result;
}
