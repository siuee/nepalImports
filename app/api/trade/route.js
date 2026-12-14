import { trade,query } from "@/lib/sources/yearbook.mjs";
export function GET(request) {
  return query(trade,["commodityId","hsCode","geoId"],request);
}
