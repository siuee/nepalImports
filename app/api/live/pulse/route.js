import { fetchNrbForex } from "@/lib/live/nrb";
import { COORDS_BY_ID } from "@/lib/live/districtCoords";
import { fetchOpenMeteoCurrent } from "@/lib/live/weather";
import { resolveMarket } from "@/lib/prices/resolvePrices.mjs";
import { boards } from "@/lib/sources/markets.mjs";

export const dynamic = "force-dynamic";

export async function GET() {
  const c = COORDS_BY_ID.kathmandu;
  const [k,forex,kathmanduWeather] = await Promise.all([
    resolveMarket(boards[0]).catch(() => null),fetchNrbForex().catch(() => null),
    c ? fetchOpenMeteoCurrent(c.lat,c.lon).catch(() => null) : null,
  ]);
  const ticker = [];
  if (k?.ok) for (const row of k.items.slice(0,6)) {
    ticker.push({kind:"kalimati",name:row.commodity,price:"NPR "+row.average+"/"+row.unit,
      deltaLabel:"wholesale · "+k.freshness,up:null,referenceDate:k.referenceDate,sourceUrl:k.sourceUrl,
      sourceLocator:row.sourceLocator,sourceReleaseId:k.sourceReleaseId,verification:k.verification});
  }
  if (forex) for (const [code,r] of Object.entries(forex.rates)) {
    ticker.push({kind:"forex",name:"NRB",price:"NPR "+r.sell+" / "+r.unit+" "+code,up:null,
      referenceDate:forex.referenceDate,sourceUrl:forex.sourceUrl,deltaLabel:"sell",verification:forex.verification});
  }
  return Response.json({kalimati:k?.ok ? {count:k.count,source:k.source,sourceUrl:k.sourceUrl,
    referenceDate:k.referenceDate,fetchedAt:k.fetchedAt,fromCache:k.fromCache,freshness:k.freshness,
    verification:k.verification,sourceReleaseId:k.sourceReleaseId} : null,forex,kathmanduWeather,ticker});
}
