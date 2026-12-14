import {municipalities,censusSource} from "@/lib/sources/tanahu.mjs";
export function GET(request) {
  const params=new URL(request.url).searchParams;
  const id=params.get("geoId");
  if (params.size && (params.size!==1 || !/^municipality:\d{5}$/.test(id)))
    return Response.json({error:"invalid_filter"},{status:400});
  const data=municipalities.filter(m=>!id || m.geoId===id);
  return Response.json({...censusSource,availability:data.length?"available":"unavailable",
    sources:[censusSource.sourceUrl,censusSource.codeSource],data});
}
