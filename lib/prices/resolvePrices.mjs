import { configuredStore } from "./snapshotStore.mjs";
import { boardFor, boards } from "../sources/markets.mjs";
import { fetchBoard } from "../sources/market.mjs";
import { kathmanduDay } from "../domain/values.mjs";
import { buildCategoryTabs } from "../live/commodityCategory.js";

// Read-only public requests. Without a configured store, coalesce checks per
// warm process and back off failed checks. Never populate the archive here.
const pending = new Map();
const paused = new Map();
function direct(board) {
  const slot = pending.get(board.market.id);
  if (slot?.until > Date.now()) return slot.request;
  if (paused.get(board.sourceId)>Date.now()) return null;
  const entry = {until:Date.now()+300000};
  entry.request = fetchBoard(board).catch(e => {
    if(e?.code==="rate_limit") paused.set(board.sourceId,Date.parse(e.retryAt));
    entry.until = Date.now()+60000;
    return null;
  });
  pending.set(board.market.id,entry);
  return entry.request;
}

export async function resolveMarket(board, store=configuredStore()) {
  let value, status;
  try {
    if (store) {
      [value,status] = await Promise.all([store.read(board),store.status(board).catch(() => null)]);
    } else value = await direct(board);
  } catch { /* Do not disclose upstream or storage exceptions. */ }
  const markets = board.sourceId === "np-ampis" ? boards.slice(1).map(b => b.market) : [];
  if (!value) return {...board,markets,ok:false,availability:"unavailable",qualityFlags:["no_validated_release"],
    fetchedAt:null,retrievedAt:null,referenceDate:null,items:[],count:0,categoryTabs:[],
    message:"No validated market release available."};
  const freshness = value.referenceDate === kathmanduDay() ? "current_for_release" : "stale";
  const degraded = !!store && (!status?.ok || status.sourceReleaseId !== value.sourceReleaseId || freshness === "stale");
  return {...value,markets,ok:true,availability:"available",fromCache:!!store,fallback:degraded,
    heading:board.market.name,retrievedAt:value.fetchedAt,categoryTabs:buildCategoryTabs(value.items),
    freshness,degraded,qualityFlags:degraded ? ["last_good"] : [],
    limitations:["Wholesale only. Source labels may include different grades and origins."]};
}

export function priceHandler(forcedSource) {
  return async request => {
    const params = new URL(request.url).searchParams;
    const source = forcedSource ?? params.get("source") ?? "kalimati";
    const market = params.get("market") ?? (source === "ampis" ? boards[1].market.id : "kalimati");
    const board = boardFor(market);
    if (!board || !["ampis","kalimati"].includes(source) || board.sourceId !== "np-" + source)
      return Response.json({ok:false,error:"invalid_market"},{status:400});
    const result = await resolveMarket(board);
    return Response.json(result,{status:result.ok ? 200 : 503});
  };
}
