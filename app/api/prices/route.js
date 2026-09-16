/**
 * Per-market price API (Kalimati vs AMPIS districts use different upstream pages, same behavior).
 *
 * Production:
 * 1. Fetch live from the official source for that market.
 * 2. If the response has price rows → upsert Redis snapshot and return live JSON.
 * 3. If live fails → return the last Redis snapshot when present (fromCache).
 *
 * Local `next dev`:
 * Prefer Redis (if UPSTASH_* is set), then the live Vercel /api/prices snapshot,
 * then the same live-scrape path as production.
 *
 * Scheduled bulk warm: GET /api/cron/refresh-prices — see vercel.json.
 */
import { AMPIS_MARKETS } from "@/lib/live/ampis";
import { resolveAmpisPrices, resolveKalimatiPrices } from "@/lib/prices/resolvePrices";

export const dynamic = "force-dynamic";

/**
 * GET /api/prices — one market per request.
 * - ?source=kalimati — Kalimati
 * - ?source=ampis&market=<uuid> — AMPIS district
 */
export async function GET(request) {
  const url = new URL(request.url);
  const source = (url.searchParams.get("source") || "kalimati").toLowerCase();
  const marketId = url.searchParams.get("market") || AMPIS_MARKETS[0]?.id;
  const preferCache = url.searchParams.get("preferCache") === "1";

  if (source === "ampis") {
    return Response.json(await resolveAmpisPrices(marketId, { preferCache }));
  }

  return Response.json(await resolveKalimatiPrices({ preferCache }));
}
