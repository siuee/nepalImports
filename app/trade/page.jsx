import Link from "next/link";
import {records} from "@/lib/sources/trade.mjs";
import TradeExplorer from "@/components/TradeExplorer";
export const metadata={title:"Agricultural trade explorer",alternates:{canonical:"/trade"}};

export default async function TradePage({searchParams}) {
  const {hsCode,flow,period}=await searchParams;
  const code=records.some(r=>r.hsCode===hsCode)?hsCode:"10059000";
  return <main className="section evidence-page">
    <Link href="/#charts" className="crop-tag">← National trade</Link>
    <h1>What crossed Nepal’s border?</h1>
    <p lang="ne">उत्पादनको स्वरूप, अवधि र साझेदार देशअनुसार नेपालको आयात र निर्यात हेर्नुहोस्।</p>
    <TradeExplorer key={code+flow+period} initial={code} annual={period==="fiscal_year"} direction={flow==="export"?"export":"import"} rows={records}/>
    <Link className="crop-tag" href="/districts/tanahu">Tanahu production and local assessment</Link>
    <Link className="crop-tag" href="/methodology">How the numbers are checked</Link>
  </main>;
}
