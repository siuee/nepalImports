import Link from "next/link";
import {notFound} from "next/navigation";
import {municipalities,resolveMunicipality} from "@/lib/sources/tanahu.mjs";
import {Census} from "@/components/Census";
import {TanahuProduction} from "@/components/Yearbook";
import {PublicEvidence,RegionalQuotes} from "@/components/PublicEvidence";

export const generateStaticParams=()=>municipalities.map(({code})=>({code}));
export async function generateMetadata({params}) {
  const {code}=await params;
  const m=resolveMunicipality("municipality:"+code);
  if(!m) notFound();
  return {title:m.name+" agricultural census and crop checks",alternates:{canonical:"/municipalities/"+m.code}};
}
export default async function LocalPage({params}) {
  const {code}=await params;
  const m=resolveMunicipality("municipality:"+code);
  if (!m) notFound();
  return <main className="section evidence-page">
    <Link className="crop-tag" href="/districts/tanahu">← Tanahu district</Link>
    <h1>{m.name} · {m.nepali}</h1>
    <Census initial={code} fixed/>
    <h2>District context only · तनहुँ जिल्ला</h2>
    <TanahuProduction/>
    {code==="40702" ? <PublicEvidence/> : <p>Local soil and climate evidence unavailable. Investigate field conditions with a local agriculture specialist.</p>}
    <RegionalQuotes/>
    <Link href="/methodology" className="crop-tag">Methods and limitations</Link>
  </main>;
}
