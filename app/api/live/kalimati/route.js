import { resolveKalimatiPrices } from "@/lib/prices/resolvePrices";

export const dynamic = "force-dynamic";

export async function GET() {
  const data = await resolveKalimatiPrices();
  if (!Array.isArray(data?.items) || data.items.length === 0) {
    return Response.json(
      { error: true, message: data?.message || "Kalimati fetch failed" },
      { status: 502 }
    );
  }
  return Response.json(data);
}
