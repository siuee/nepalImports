import {explain} from "../../../lib/analytics/questions.mjs";
export function GET(request) {
  const p=new URL(request.url).searchParams;
  const response=p.size===2 && explain(p.get("topic"),p.get("lang"));
  return response?Response.json(response,{headers:{"Cache-Control":"public, max-age=0, s-maxage=300"}}):
    Response.json({error:"invalid_topic_or_language"},{status:400});
}
