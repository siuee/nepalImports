import { fetchNrbForex } from "@/lib/live/nrb";
import { COORDS_BY_ID } from "@/lib/live/districtCoords";
import { fetchOpenMeteoCurrent } from "@/lib/live/weather";
import { resolveKalimatiPrices } from "@/lib/prices/resolvePrices";

export const dynamic = "force-dynamic";
export const revalidate = 900;

function formatFxLabel(code, r) {
  if (!r) return "";
  const n = r.nprForQuote;
  if (code === "INR") return `Rs.${n.toFixed(2)}/100 INR`;
  if (code === "JPY") return `Rs.${n.toFixed(2)}/¥10`;
  return `Rs.${n.toFixed(2)}/${code}`;
}

export async function GET() {
  const [kalimati, forex, ktm] = await Promise.all([
    resolveKalimatiPrices().catch(() => null),
    fetchNrbForex().catch(() => null),
    (async () => {
      const c = COORDS_BY_ID.kathmandu;
      if (!c) return null;
      return fetchOpenMeteoCurrent(c.lat, c.lon).catch(() => null);
    })(),
  ]);

  const ticker = [];
  const rows = Array.isArray(kalimati?.items) ? kalimati.items : [];

  if (rows.length) {
    const slice = [...rows]
      .sort((a, b) => (Number(b.average ?? b.avg) || 0) - (Number(a.average ?? a.avg) || 0))
      .slice(0, 6);
    for (const it of slice) {
      const avg = it.average ?? it.avg;
      ticker.push({
        kind: "kalimati",
        name: it.englishLabel || it.commodity || it.name,
        price: `Rs.${avg}/${it.unit}`,
        deltaLabel: "wholesale",
        up: null,
      });
    }
  }

  if (forex?.rates) {
    for (const code of ["USD", "INR", "EUR", "AUD"]) {
      const r = forex.rates[code];
      if (!r) continue;
      const d = r.deltaPct;
      ticker.push({
        kind: "forex",
        name: `${code}/NPR`,
        price: formatFxLabel(code, r),
        deltaLabel: d == null ? "NRB sell" : `${d >= 0 ? "+" : ""}${d.toFixed(2)}%`,
        up: d == null ? null : d >= 0,
      });
    }
  }

  return Response.json({
    kalimati: rows.length
      ? {
          heading: kalimati.heading,
          count: kalimati.count ?? rows.length,
          fetchedAt: kalimati.fetchedAt,
          source: kalimati.source,
          sourceUrl: kalimati.sourceUrl,
          fromCache: Boolean(kalimati.fromCache),
        }
      : null,
    forex: forex
      ? {
          publishedDate: forex.publishedDate,
          previousDate: forex.previousDate,
          rates: forex.rates,
          source: forex.source,
          sourceUrl: forex.sourceUrl,
        }
      : null,
    kathmanduWeather: ktm,
    ticker,
  });
}
