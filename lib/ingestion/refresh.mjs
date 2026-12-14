import { randomUUID } from "node:crypto";
import { timingSafeEqual } from "node:crypto";
import { boards } from "../sources/markets.mjs";
import { fetchBoard, validateRelease } from "../sources/market.mjs";
import { configuredStore } from "../prices/snapshotStore.mjs";
import { kathmanduDay } from "../domain/values.mjs";

export const authorized = (header, secret) => {
  if (!secret?.trim() || !header) return false;
  const a = Buffer.from(header), b = Buffer.from("Bearer " + secret);
  return a.length === b.length && timingSafeEqual(a,b);
};

const failures = new Set(["date","row_count","columns","range","unit","collapse","regression","duplicate",
  "headers","integrity","schema","source","rate_limit","size","mime","upstream","locator","timeout"]);
const iso = () => new Date().toISOString();

async function processBoard(board, store, fetcher, runId, deadline) {
  const result = { marketId:board.market.id, sourceId:board.sourceId, runId, attemptedAt:iso(),
    ok:false, saved:false, rows:0, error:null };
  let stage = "storage";
  try {
    const previous = await store.read(board);
    if (Date.now() >= deadline) throw Object.assign(new Error(), {code:"timeout"});
    stage = "upstream";
    const row = validateRelease(board,await fetcher(board),previous);
    stage = "storage";
    const write = await store.setSnapshotResult(board,row,previous,runId);
    if (!write?.ok) result.error = write?.error ?? "storage";
    else Object.assign(result, {ok:true,saved:write.saved,rows:row.count,unmapped:row.unmapped,
      referenceDate:row.referenceDate,sourceReleaseId:row.sourceReleaseId,
      stale:row.referenceDate !== kathmanduDay(),retrievedAt:row.fetchedAt});
  } catch (e) {
    if(e?.code==="rate_limit" && Date.parse(e.retryAt)>Date.now()) result.retryAt=e.retryAt;
    result.error = failures.has(e?.code) ? e.code : stage;
  }
  try { await store.record(board,result); }
  catch { result.ok = false; result.error = "status_write"; }
  return result;
}

export async function runRefresh({ store=configuredStore(), targets=boards, fetcher=fetchBoard,
  gapMs=650, budget=95000 }={}) {
  const runId = randomUUID(), start = Date.now();
  if (!store) return {status:"failed",error:"storage_unavailable",ok:false,savedSnapshots:0,runId};
  if (!(await store.claim(runId))) return {status:"busy",ok:false,savedSnapshots:0,runId};
  const results = [];
  const paused=new Map();
  try {
    for (const board of targets) {
      if (Date.now() - start >= budget) {
        results.push({marketId:board.market.id,ok:false,saved:false,error:"deferred"});
        continue;
      }
      let retryAt=paused.get(board.sourceId);
      if (!retryAt && store.status) {
        try {
          const last=await store.status(board);
          if(last?.error==="rate_limit" && Date.parse(last.retryAt)>Date.now()) retryAt=last.retryAt;
        } catch { /* Snapshot validation still requires a successful head read. */ }
      }
      if (retryAt) {
        const skipped={marketId:board.market.id,sourceId:board.sourceId,attemptedAt:iso(),runId,
          ok:false,saved:false,rows:0,error:"rate_limit",retryAt,deferred:true};
        paused.set(board.sourceId,retryAt);
        try {await store.record(board,skipped);} catch {skipped.error="status_write";}
        results.push(skipped);
        continue;
      }
      if (results.length && gapMs) await new Promise(resolve => setTimeout(resolve,gapMs));
      const result=await processBoard(board,store,fetcher,runId,start+budget);
      results.push(result);
      if(result.error==="rate_limit") paused.set(board.sourceId,result.retryAt??new Date(Date.now()+900000).toISOString());
    }
  } finally {
    await store.release(runId).catch(() => {});
  }
  const successes = results.filter(r => r.ok).length;
  const ok = successes === targets.length && successes > 0;
  return {ok,status:ok ? "success" : successes ? "partial" : "failed",
    runId,startedAt:new Date(start).toISOString(),durationMs:Date.now()-start,
    savedSnapshots:results.filter(r => r.saved).length,
    unchanged:results.filter(r => r.ok && !r.saved).length,totalMarkets:targets.length,
    kalimati:results.find(r => r.marketId === "kalimati") ?? null,
    ampis:results.filter(r => r.marketId !== "kalimati")};
}

export async function refreshRoute(request) {
  if (!authorized(request.headers.get("authorization"),process.env.CRON_SECRET))
    return Response.json({ok:false,error:"unauthorized"},{status:401});
  const params=new URL(request.url).searchParams;
  if(params.size>1 || (params.size && !params.has("market"))) return Response.json({ok:false,error:"market"},{status:400});
  const id = params.get("market");
  const targets = id === null ? boards : boards.filter(b => b.market.id === id);
  if (!targets.length) return Response.json({ok:false,error:"market"},{status:400});
  try {
    const result = await runRefresh({targets});
    const alert = !result.ok || [result.kalimati,...(result.ampis || [])].some(r => r?.stale);
    if (alert) console.warn("market_refresh",JSON.stringify(result));
    else console.info("market_refresh",JSON.stringify(result));
    return Response.json(result,{status:result.status === "busy" ? 409 : result.status === "failed" ? 503 : result.ok ? 200 : 207});
  } catch {
    console.error("market_refresh storage_error");
    return Response.json({ok:false,status:"failed",error:"storage"},{status:503});
  }
}
