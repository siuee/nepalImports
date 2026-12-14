import { trade,query } from "../../../lib/sources/yearbook.mjs";
import { records } from "../../../lib/sources/trade.mjs";
export function GET(request) {
  return query([...trade,...records],["commodityId","hsCode","geoId","periodType","sourceId","flow","sourceReleaseId"],request);
}
