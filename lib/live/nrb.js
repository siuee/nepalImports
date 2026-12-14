import { acquire } from "../sources/http.mjs";
import { check, decimal, kathmanduDay, validDay } from "../domain/values.mjs";

export async function fetchNrbForex() {
  const end = kathmanduDay();
  const start = kathmanduDay(new Date(Date.now()-10*86400000));
  const sourceUrl = "https://www.nrb.org.np/api/forex/v1/rates?from="+start+"&to="+end+"&page=1&per_page=40";
  const {data} = await acquire(sourceUrl,{json:true});
  const days = data?.data?.payload;
  check(Array.isArray(days) && days.length && days.every(d => validDay(d.date) && d.date >= start && d.date <= end)
    && new Set(days.map(d => d.date)).size === days.length, "date");
  const [latest,previous] = days.sort((a,b) => b.date.localeCompare(a.date));
  const rates = {};
  for (const code of ["USD","INR","EUR","GBP","AUD","JPY","CNY"]) {
    const matches = latest.rates.filter(r => r.currency?.iso3 === code);
    if (matches.length !== 1) continue;
    const [r] = matches;
    const unit = decimal(r.currency.unit), sell = decimal(r.sell), buy = decimal(r.buy);
    if (!Number.isInteger(unit) || !unit || !sell || !buy || buy > sell) continue;
    const prev = previous?.rates?.find(x => x.currency?.iso3 === code);
    const base = decimal(prev?.sell);
    const deltaPct = base && decimal(prev.currency.unit) === unit ? Number(((sell-base)*100/base).toFixed(2)) : null;
    rates[code] = {name:r.currency.name || code,unit,buy,sell,nprForQuote:sell,deltaPct};
  }
  check(Object.keys(rates).length, "rates");
  return {source:"Nepal Rastra Bank",sourceUrl,sourceId:"np-nrb",sourceLocator:"data.payload by date and currency.iso3",
    verification:"validated",evidenceType:"official_observation",retrievedAt:new Date().toISOString(),
    publishedDate:latest.date,referenceDate:latest.date,previousDate:previous?.date ?? null,
    freshness:latest.date === end ? "current_for_release" : "unknown",rates};
}
