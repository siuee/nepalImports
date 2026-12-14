import {weekly} from "../../../lib/sources/weekly.mjs";
import climate from "@/data/damauli-climate.json";
export function GET(request) {
  const params=new URL(request.url).searchParams;
  if (params.size===1 && params.get("scope")==="tanahu-weekly")
    return Response.json({...weekly,sources:[weekly.sourceUrl],qualityFlags:["historical","selected_stations"]});
  if (params.size!==1 || params.get("station")!=="0817")
    return Response.json({error:"use_public_station_0817"},{status:400});
  return Response.json({data:climate,referencePeriod:climate.referencePeriod,availability:"available",
    sources:[climate.stationUrl,climate.sourceUrl],qualityFlags:["gridded_model"],
    limitations:["Modeled gridded climate near a public station. No field observation or irrigation inference."]});
}
