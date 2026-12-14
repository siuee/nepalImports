/**
 * Live scrape → Redis snapshot → (local `next dev` only) the deployed site’s /api/prices.
 *
 * Vercel already saves successful scrapes in Upstash. Localhost usually cannot scrape
 * Kalimati/AMPIS, and often has no Redis env — so it reuses the live app’s last snapshot.
 */
import { AMPIS_MARKETS } from "@/lib/live/ampis";
import { buildAmpisPricesPayload, buildKalimatiPricesPayload } from "@/lib/prices/livePayload";
import { priceRowCount } from "@/lib/prices/priceRowCount";
import {
  getSnapshot,
  setSnapshot,
  snapshotKeyAmpis,
  snapshotKeyKalimati,
} from "@/lib/prices/snapshotStore";

const LIVE_TIMEOUT_MS = process.env.NODE_ENV === "development" ? 6000 : 12000;

function ampisErrorJson(marketId, message) {
  const market = AMPIS_MARKETS.find((m) => m.id === marketId) || AMPIS_MARKETS[0];
  return {
    ok: false,
    fallback: true,
    message,
    source: "Agriculture Market Price Information System (AMPIS)",
    sourceUrl: market ? `https://ampis.gov.np/market-price/${market.id}` : "https://ampis.gov.np/",
    heading: "दैनिक बजार मूल्य सूची",
    dateNepali: null,
    fetchedAt: new Date().toISOString(),
    market: market || null,
    markets: AMPIS_MARKETS,
    categoryTabs: [{ id: "all", labelEn: "All", labelNp: "सबै", count: 0 }],
    count: 0,
    items: [],
  };
}

function kalimatiErrorJson(message) {
  return {
    ok: false,
    fallback: true,
    message,
    source: "Kalimati Fruits & Vegetable Market Development Board",
    sourceUrl: "https://kalimatimarket.gov.np/price",
    heading: null,
    dateNepali: null,
    fetchedAt: new Date().toISOString(),
    market: { id: "kalimati", name: "Kalimati, Kathmandu", nepali: "कालीमाटी, काठमाडौं" },
    markets: [],
    categoryTabs: [{ id: "all", labelEn: "All", labelNp: "सबै", count: 0 }],
    count: 0,
    items: [],
  };
}

function withCacheMeta(stored, liveErrorMessage) {
  return {
    ...stored,
    ok: stored?.ok !== false,
    fallback: false,
    fromCache: true,
    cacheServedAt: new Date().toISOString(),
    ...(liveErrorMessage ? { liveErrorMessage } : {}),
  };
}

function isLocalDev() {
  return process.env.NODE_ENV !== "production" && !process.env.VERCEL;
}

function livePricesOrigin() {
  if (!isLocalDev()) return null;
  const origin = (
    process.env.LIVE_PRICES_ORIGIN ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://nepal-imports.vercel.app"
  ).replace(/\/$/, "");
  if (!origin || /localhost|127\.0\.0\.1/i.test(origin)) return null;
  return origin;
}

async function withTimeout(promise, ms = LIVE_TIMEOUT_MS) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Live market fetch timed out")), ms);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchProductionPrices(query) {
  const origin = livePricesOrigin();
  if (!origin) return null;
  try {
    const res = await fetch(`${origin}/api/prices?${query}&preferCache=1`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return priceRowCount(json) > 0 ? json : null;
  } catch {
    return null;
  }
}

async function resolveMarket({
  key,
  buildLive,
  productionQuery,
  emptyMessage,
  failMessage,
  errorJson,
  preferCache = false,
}) {
  if (isLocalDev() || preferCache) {
    const cached = await getSnapshot(key);
    if (priceRowCount(cached) > 0) {
      return withCacheMeta(cached);
    }
    if (isLocalDev()) {
      const remote = await fetchProductionPrices(productionQuery);
      if (remote) {
        return withCacheMeta(remote, "Loaded from the live site Redis snapshot");
      }
    }
  }

  let liveErrorMessage = null;
  try {
    const payload = await withTimeout(buildLive());
    if (priceRowCount(payload) > 0) {
      await setSnapshot(key, payload);
      return payload;
    }
    liveErrorMessage = emptyMessage;
  } catch (err) {
    liveErrorMessage = err instanceof Error ? err.message : failMessage;
  }

  const cached = await getSnapshot(key);
  if (priceRowCount(cached) > 0) {
    return withCacheMeta(cached, liveErrorMessage);
  }

  const remote = await fetchProductionPrices(productionQuery);
  if (remote) {
    return withCacheMeta(remote, liveErrorMessage || "Loaded from the live site Redis snapshot");
  }

  return errorJson(liveErrorMessage || failMessage);
}

export async function resolveKalimatiPrices({ preferCache = false } = {}) {
  return resolveMarket({
    key: snapshotKeyKalimati(),
    buildLive: () => buildKalimatiPricesPayload(),
    productionQuery: "source=kalimati",
    emptyMessage: "Official source returned no price rows for today.",
    failMessage: "Kalimati scrape failed",
    errorJson: kalimatiErrorJson,
    preferCache,
  });
}

export async function resolveAmpisPrices(marketId, { preferCache = false } = {}) {
  const id = marketId || AMPIS_MARKETS[0]?.id;
  return resolveMarket({
    key: snapshotKeyAmpis(id),
    buildLive: () => buildAmpisPricesPayload(id),
    productionQuery: `source=ampis&market=${encodeURIComponent(id)}`,
    emptyMessage: "Official source returned no price rows for this market.",
    failMessage: "AMPIS scrape failed",
    errorJson: (message) => ampisErrorJson(id, message),
    preferCache,
  });
}
