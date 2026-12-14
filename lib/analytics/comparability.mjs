const valid=n=>Number.isFinite(n) && n>=0;
const same=(a,b,keys)=>keys.every(k=>a[k]!==null && a[k]!==undefined && a[k]===b[k]);

export function growth(current,prior) {
  if (!current || !prior || !same(current,prior,["hsCode","hsEdition","form","flow","partner","unit","reporter"]) ||
    !same(current.referencePeriod,prior.referencePeriod,["type","months","window"]) ||
    parseInt(current.referencePeriod.labelBS,10)!==parseInt(prior.referencePeriod.labelBS,10)+1 ||
    current.verification!=="validated" || prior.verification!=="validated" ||
    !valid(current.value) || !valid(prior.value) || prior.value===0) return null;
  return 100*(current.value-prior.value)/prior.value;
}

export function alignedValue(rows) {
  if (!rows.length || new Set(rows.map(r=>r.partner)).size!==rows.length ||
    rows.some(r=>/^(world|total|all)$/i.test(r.partner) || !valid(r.value) ||
      !same(r,rows[0],["hsCode","sourceReleaseId","flow","unit","form"]) || r.unit!=="NPR")) return null;
  const included=rows.filter(r=>r.quantityUnit==="kg" && valid(r.quantity) && r.quantity>0);
  const sum=(list,k)=>list.reduce((s,r)=>s+r[k],0);
  const kg=sum(included,"quantity"), covered=sum(included,"value"), total=sum(rows,"value");
  return {perReportedKg:kg?covered/kg:null,valueCoverage:total?covered/total:null,rows:included.length,totalRows:rows.length};
}

export function displacement(row,scenario) {
  if (row.flow!=="import" || row.verification!=="validated" || row.quantityUnit!=="kg" ||
      !(row.quantity>0) || !valid(scenario.extraKg) || !same(row,scenario,["sourceReleaseId","hsCode","form"]) ||
      scenario.confirmed!==true) return null;
  const capped=Math.min(row.quantity,scenario.extraKg);
  return {share:scenario.extraKg/row.quantity,capped,unallocated:scenario.extraKg-capped};
}

export function peerDifference(local,peer) {
  if (!local || !peer || !same(local,peer,["cropId","variety","agrozone","season","irrigation","year","areaType","yieldUnit"]) ||
    local.areaType!=="harvested" || !valid(peer.yield) || !valid(local.yield)) return null;
  return {difference:peer.yield-local.yield,interpretation:"descriptive_only"};
}
