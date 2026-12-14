// Planning arithmetic only. All inputs must be explicitly supplied in the
// indicated units. Never infer income, conversion factors or attainable yield.
const valid = n => Number.isFinite(n) && n >= 0;
const bounded = n => valid(n) && n <= Number.MAX_SAFE_INTEGER ? n : null;

export function recoveredKg(inputKg,recoveryPct) {
  if (!valid(inputKg) || !valid(recoveryPct) || recoveryPct > 100) return null;
  return bounded(inputKg * recoveryPct / 100);
}

export function productionTonnes(areaHa,tonnesPerHa) {
  if (!valid(areaHa) || areaHa === 0 || !valid(tonnesPerHa)) return null;
  return bounded(areaHa*tonnesPerHa);
}

export function monthlyFlow(current,previous) {
  const compatible = r => r?.periodType === "fiscal_ytd" && Number.isInteger(r.month) &&
    r.month >= 1 && r.month <= 12 && valid(r.value) && r.verification === "validated" &&
    ["fiscalYear","scope","unit","edition","seriesVersion"].every(k => typeof r[k] === "string" && r[k]);
  if (!compatible(current)) return {value:null,reason:"incomplete"};
  if (current.month === 1) return {value:current.value};
  if (!compatible(previous) || previous.month !== current.month-1 ||
      ["fiscalYear","scope","unit","edition"].some(k => previous[k] !== current[k]))
    return {value:null,reason:"incomparable"};
  if (current.seriesVersion !== previous.seriesVersion || previous.value > current.value)
    return {value:null,reason:"revision_conflict"};
  return {value:current.value-previous.value};
}

export function compareOutput(areaHa,baselineYield,scenarioYield) {
  const baseline=productionTonnes(areaHa,baselineYield), scenario=productionTonnes(areaHa,scenarioYield);
  if(baseline===null || scenario===null) return null;
  return {baseline,scenario,delta:scenario-baseline,unit:"t",evidenceType:"user_scenario"};
}
