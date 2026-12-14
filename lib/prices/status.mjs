import {municipalities,censusSource,irrigation} from "../sources/tanahu.mjs";
import soil from "../../data/damauli-soil.json" with {type:"json"};
import climate from "../../data/damauli-climate.json" with {type:"json"};
import {crops} from "../domain/crops.mjs";
import {records} from "../sources/trade.mjs";
import {production as district} from "../sources/production.mjs";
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
        retryAt:attempt?.retryAt??null,lastAttempt:attempt?.attemptedAt ?? null, error:attempt?.error ?? null,
        referenceDate:r?.referenceDate ?? null,publishedAt:null,releaseId:r?.sourceReleaseId ?? null,
        lastSuccess:attempt?.ok ? attempt.retrievedAt : r?.fetchedAt ?? null,
        count:r?.count ?? null,unmapped:r?.unmapped ?? null,parser:r?.parserVersion ?? null};
    } catch { return {...base,state:"storage_error"}; }
  }));
  const customs = [...new Map(records.map(r=>[r.sourceReleaseId,r])).values()].map(({sourceUrl,sourceReleaseId,referencePeriod,retrievedAt,verification}) =>
    ({sourceUrl,sourceReleaseId,referencePeriod,retrievedAt,verification,rows:records.filter(r=>r.sourceReleaseId===sourceReleaseId).length}));
  const pilot={
    irrigation,
    production:[...new Map(district.map(r=>[r.sourceReleaseId,r])).values()].map(r=>({
      sourceUrl:r.sourceUrl,referencePeriod:r.referencePeriod,retrievedAt:r.retrievedAt,rawHash:r.rawHash,
      rows:district.filter(x=>x.sourceReleaseId===r.sourceReleaseId).length,verification:r.verification})),
    census:{...censusSource,localities:municipalities.length,facts:municipalities.reduce((n,m)=>n+m.facts.length,0)},
    climate:{sourceUrl:climate.sourceUrl,grid:[climate.longitude,climate.latitude],days:climate.days,referencePeriod:climate.referencePeriod,
      sha256:climate.dailyHash,retrievedAt:climate.retrievedAt,methodVersion:climate.methodVersion},
    model:{sourceUrl:soil.sourceUrl,rawHash:soil.rawHash,referenceDate:soil.referenceDate,retrievedAt:soil.retrievedAt,qualityFlags:soil.qualityFlags},
    cropReferences:crops.length,locallyReviewed:crops.filter(r=>r.reference.localReview==="approved").length};
  return {sources:registry,customs,pilot,yearbook:{...yearbook,tradeRows:trade.length,productionRows:production.length},markets,checkedAt:new Date().toISOString()};
}
