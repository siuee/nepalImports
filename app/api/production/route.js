import { production,query } from "@/lib/sources/yearbook.mjs";
export function GET(request) {
  return query(production,["geoId","cropId"],request);
}
