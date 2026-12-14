import {assess} from "../../../lib/analytics/assessment.mjs";
const send=(data,status)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function POST(request) {
  if(new URL(request.url).search || !/^application\/json(?:;|$)/i.test(request.headers.get("content-type")||""))
    return send({error:"json_required"},400);
  const max=4096;
  if (Number(request.headers.get("content-length"))>max) return send({error:"too_large"},413);
  try {
    let size=0;
    const chunks=[];
    for await (const chunk of request.body) {
      size+=chunk.byteLength;
      if (size>max) return send({error:"too_large"},413);
      chunks.push(chunk);
    }
    return send(assess(JSON.parse(Buffer.concat(chunks).toString("utf8"))),200);
  } catch { return send({error:"invalid_assessment"},400); }
}
