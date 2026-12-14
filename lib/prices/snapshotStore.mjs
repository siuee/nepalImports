import { Redis } from "@upstash/redis";
import { validateRelease } from "../sources/market.mjs";

const P = "prices:v2:" + (process.env.VERCEL_ENV || "local") + ":";
const dayKey = (id,date) => P + "day:" + id + ":" + date;
const lease = P + "lock";
const head = id => P + "current:" + id;
const report = id => P + "status:" + id;

// The owner must still hold the lease at commit time. Keys use a new namespace:
// v1 snapshots lost raw units, so a v1 fallback would bypass verification.
const publish = `
  if redis.call("GET", KEYS[1]) ~= ARGV[1] then return "lost_lease" end
  local old = redis.call("GET", KEYS[2])
  if old then
    local prev = cjson.decode(old)
    if prev.sourceReleaseId ~= ARGV[2] then return "conflict" end
    if prev.sourceReleaseId == ARGV[3] then
      redis.call("SET", KEYS[4], old)
      return "unchanged"
    end
  elseif ARGV[2] ~= "" then return "conflict" end
  if redis.call("EXISTS",KEYS[3]) == 1 then return "replay" end
  redis.call("MSET", KEYS[3], ARGV[4], KEYS[2], ARGV[4], KEYS[4], ARGV[4])
  return "saved"
`;

export function snapshotStore(redis) {
  return {
    claim: async token => (await redis.set(lease,token,{nx:true,ex:130})) === "OK",
    release: token => redis.eval('if redis.call("GET",KEYS[1]) == ARGV[1] then return redis.call("DEL",KEYS[1]) end return 0',[lease],[token]),
    async read(board) {
      const value = await redis.get(head(board.market.id));
      return value === null ? null : validateRelease(board,value);
    },
    async history(board,days) {
      if (!days.length || days.length > 31) throw Error("days");
      const values = await redis.mget(...days.map(d => dayKey(board.market.id,d)));
      if (!Array.isArray(values) || values.length !== days.length) throw Error("incomplete");
      return values.map((value,i) => {
        if (value === null) return null;
        if (value?.referenceDate !== days[i]) throw Error("day");
        return validateRelease(board,value);
      }).filter(Boolean);
    },
    async status(board) {
      return redis.get(report(board.market.id));
    },
    async record(board,result) {
      if (await redis.set(report(board.market.id),result) !== "OK") throw new Error("status");
    },
    async setSnapshotResult(board, value, previous, token) {
      validateRelease(board,value,previous);
      const archive = P + "release:" + board.market.id + ":" + value.referenceDate + ":" + value.sourceReleaseId;
      try {
        const result = await redis.eval(publish, [lease,head(board.market.id),archive,dayKey(board.market.id,value.referenceDate)],
          [token,previous?.sourceReleaseId ?? "",value.sourceReleaseId,JSON.stringify(value)]);
        if (result === "saved" || result === "unchanged") return {ok:true,saved:result === "saved"};
        return {ok:false,error:["lost_lease","replay","conflict"].includes(result) ? result : "storage"};
      } catch {
        return {ok:false,error:"storage"};
      }
    },
  };
}

export function configuredStore() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return snapshotStore(new Redis({url,token,retry:false,signal:() => AbortSignal.timeout(3500)}));
}
