import model from "../../../data/damauli-soil.json" with {type:"json"};
export function GET(request) {
  const params=new URL(request.url).searchParams;
  if(params.size!==1 || params.get("point")!=="damauli-public")
    return Response.json({error:"public_point_only"},{status:400});
  return Response.json({data:model,availability:model.availability,referencePeriod:null,
    sources:[model.sourceUrl,model.stationUrl],qualityFlags:model.qualityFlags,limitations:model.limitations,
    retrievedAt:model.retrievedAt,methodVersion:"narc-public-point-v1"});
}
