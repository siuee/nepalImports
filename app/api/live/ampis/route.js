import { AMPIS_MARKETS } from "@/lib/live/ampis";
import { resolveAmpisPrices } from "@/lib/prices/resolvePrices";

export const dynamic = "force-dynamic";

export async function GET(request) {
  const url = new URL(request.url);
  const marketId = url.searchParams.get("market") || AMPIS_MARKETS[0]?.id;
  const data = await resolveAmpisPrices(marketId);
  if (!Array.isArray(data?.items) || data.items.length === 0) {
    return Response.json(
      { error: true, message: data?.message || "AMPIS fetch failed" },
      { status: 502 }
    );
  }
  return Response.json(data);
}
