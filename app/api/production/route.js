import { query } from "../../../lib/sources/yearbook.mjs";
import {production} from "../../../lib/sources/production.mjs";
export function GET(request) {
  return query(production,["geoId","cropId","fiscalYear"],request);
}
