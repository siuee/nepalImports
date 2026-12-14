import {records} from "../sources/trade.mjs";
import { yearbook,trade,production } from "../sources/yearbook.mjs";
import { registry } from "../sources/registry.mjs";
import { boards } from "../sources/markets.mjs";
import { configuredStore } from "./snapshotStore.mjs";
import { kathmanduDay } from "../domain/values.mjs";

export async function dataStatus(store=configuredStore()) {
  const markets = await Promise.all(boards.map(async board => {
    const base = {id:board.market.id,name:board.market.name,sourceId:board.sourceId,url:board.sourceUrl};
    if (!store) return {...base,state:"storage_unavailable"};
    try {
      const [r,attempt] = await Promise.all([store.read(board),store.status(board)]);
      const stale = r && r.referenceDate !== kathmanduDay();
      return {...base,state:!r ? "unavailable" : !attempt?.ok || attempt.sourceReleaseId !== r.sourceReleaseId
        ? "degraded" : stale ? "stale" : "current_for_release",
        lastAttempt:attempt?.attemptedAt ?? null, error:attempt?.error ?? null,
        referenceDate:r?.referenceDate ?? null,publishedAt:null,releaseId:r?.sourceReleaseId ?? null,
        lastSuccess:attempt?.ok ? attempt.retrievedAt : r?.fetchedAt ?? null,
        count:r?.count ?? null,unmapped:r?.unmapped ?? null,parser:r?.parserVersion ?? null};
    } catch { return {...base,state:"storage_error"}; }
  }));
  const customs = [...new Map(records.map(r=>[r.sourceReleaseId,r])).values()].map(({sourceUrl,sourceReleaseId,referencePeriod,retrievedAt,verification}) =>
    ({sourceUrl,sourceReleaseId,referencePeriod,retrievedAt,verification,rows:records.filter(r=>r.sourceReleaseId===sourceReleaseId).length}));
  return {sources:registry,customs,yearbook:{...yearbook,tradeRows:trade.length,productionRows:production.length},markets,checkedAt:new Date().toISOString()};
}
