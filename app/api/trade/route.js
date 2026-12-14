import { trade,query } from "../../../lib/sources/yearbook.mjs";
import { customsRecords } from "../../../lib/sources/customsRecords.mjs";
export function GET(request) {
  return query([...trade,...customsRecords],["commodityId","hsCode","geoId","periodType","sourceId"],request);
}
