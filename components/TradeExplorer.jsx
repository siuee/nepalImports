"use client";
import {useState} from "react";
import {displacement} from "@/lib/analytics/comparability.mjs";

const fmt=(n,places=2)=>n==null?"Unavailable":n.toLocaleString("en-US",{maximumFractionDigits:places});
function Scenario({row}) {
  const [extra,setExtra]=useState("");
  const [confirmed,confirm]=useState(false);
  const r=displacement(row,{...row,confirmed,extraKg:extra.trim()?Number(extra):null});
  return <details><summary>Compare additional supply · सम्भावित थप आपूर्ति</summary>
    <p>Hypothetical mass only. Enter extra saleable kilograms after losses, for the exact product and period above.</p>
    <label>Additional kg<input value={extra} onChange={e=>setExtra(e.target.value)} type="number" min="0" step="any"/></label>
    <label>Do form, quality, delivery period and units match?
      <select value={confirmed?"yes":"unknown"} onChange={e=>confirm(e.target.value==="yes")}><option value="unknown">Unconfirmed</option><option value="yes">Assume a match for this scenario</option></select>
    </label>
    <p aria-live="polite">{r ? "Extra mass equals "+fmt(100*r.share)+"% of reported imports. At most "+fmt(r.capped)+" kg overlaps. "+fmt(r.unallocated)+" kg remains unallocated." : "Enter a nonnegative quantity and confirm compatibility."}</p>
    <p>Buyer acceptance, timing, logistics and costs remain unknown. <span lang="ne">यो उदाहरणले आयात घट्ने वा आम्दानी हुने ग्यारेन्टी गर्दैन।</span></p>
  </details>;
}

export default function TradeExplorer({rows,initial,direction,annual=false}) {
  const [code,setCode]=useState(initial),[flow,setFlow]=useState(direction),[period,setPeriod]=useState(annual?"fiscal_year":"fiscal_ytd");
  const products=[...new Map(rows.map(r=>[r.hsCode,r])).values()];
  const product=products.find(r=>r.hsCode===code);
  const keyFor=r=>r.referencePeriod.type==="fiscal_year"?"fiscal_year":
    r.referencePeriod.labelBS==="2083/84" && r.referencePeriod.months===4?"fiscal_ytd":r.sourceReleaseId;
  const releases=[...new Map(rows.map(r=>[keyFor(r),r])).values()];
  const series=rows.filter(r=>r.hsCode===code && r.flow===flow);
  const row=series.find(r=>keyFor(r)===period);
  const crop={"10059000":"maize","07019000":"potato","07020000":"tomato","07032000":"garlic","09101110":"ginger","09083110":"large-cardamom"}[code];
  const other=rows.find(r=>r.hsCode===code && r.flow!==flow && r.sourceReleaseId===row?.sourceReleaseId);
  const balance=other && (flow==="export"?1:-1)*(Number(row.rawValue)-Number(other.rawValue))*1000;
  return <section className="evidence-panel">
    <div className="evidence-grid">
      <label>Product · वस्तु<select value={code} onChange={e=>setCode(e.target.value)}>
        {products.map(r=><option key={r.hsCode} value={r.hsCode}>{r.name} · {r.form} · {r.nepali}</option>)}</select></label>
      <label>Trade · व्यापार<select value={flow} onChange={e=>setFlow(e.target.value)}>
        <option value="import">Import · आयात</option><option value="export">Export · निर्यात</option></select></label>
      <label>Period · अवधि<select value={period} onChange={e=>setPeriod(e.target.value)}>
        {releases.map(r=><option key={keyFor(r)} value={keyFor(r)}>{r.referencePeriod.labelBS} · {r.referencePeriod.window} · {r.referencePeriod.months} mo</option>)}</select></label>
    </div>
    <div aria-live="polite">
      <h2>{product.name} · {product.form} · HS {code}</h2>
      {row ? <>
        <p>FY {row.referencePeriod.labelBS} · {row.referencePeriod.window} · {row.referencePeriod.months} months · validated against partner rows</p>
        <h3>{fmt(row.quantity,3)} kg · NPR {fmt(row.value,0)}</h3>
        <p>Rounded quantities and values. Declared border value per reported kg · NPR {fmt(row.declaredNprPerKg)}.</p>
        <p>{fmt(row.shareOfFlowValue*100,6)}% of the declared value of all goods in this {flow} window.
          {" "}<a href={row.sourceUrl}>All goods · {row.denominator.sourceLocator}</a></p>
        {other && <p>Exports less imports for this code and period · NPR {fmt(balance,0)}.</p>}
        <p>These are national declarations. They cannot establish local demand, farm prices or obtainable export revenue.</p>
        <div className="scroll" tabIndex={0}><table><caption>{flow==="export"?"Destinations":"Suppliers"} · share of declared value</caption>
          <thead><tr>{["Country","kg","NPR","Share","Source row"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{row.partners.map(p=><tr key={p.partner}><th scope="row">{p.partner}</th>
            <td>{fmt(p.quantity,3)}</td><td>{fmt(p.value,0)}</td><td>{p.valueShare==null?"—":fmt(100*p.valueShare,3)+"%"}</td>
            <td><a href={row.sourceUrl}>{p.sourceLocator.split("!")[1]}</a></td></tr>)}</tbody></table></div>
        <p>Partner value concentration (HHI) · {fmt(row.hhi,4)}. A value closer to one means more trade with fewer partners.</p>
        <small><a href={row.sourceUrl}>Nepal Customs XLSX · {row.sourceLocator}</a> · partner sheet {row.partners[0].sourceLocator.split("!")[0]} · retrieved {row.retrievedAt.slice(0,10)} UTC</small>
        <p><a href={"/api/trade?sourceId=np-customs&hsCode="+code+"&flow="+flow+"&sourceReleaseId="+row.sourceReleaseId} download="nepal-trade.json">Record, raw units and sources (JSON)</a></p>
        {flow==="export" && row.partners.some(p=>p.partner==="India") && <details>
          <summary>India · what to verify before shipping · भारतमा पठाउनुअघि</summary>
          <ol>
            <li>Identify the commodity form, grade, lot, packaging and intended use. Obtain written acceptance criteria and a rejection procedure from the importer.</li>
            <li>Confirm current plant health, inspection and origin documents with the relevant authorities. Start with
              {" "}<a href="https://tepc.gov.np/pages/exports-transit-procedure">Nepal TEPC</a> and the
              {" "}<a href="https://fssai.gov.in/upload/uploadfiles/files/Food%20Imports%20Manual.pdf">FSSAI food imports manual</a>. Applicability requires confirmation for this shipment.</li>
            {code==="09083110" && <li>Check drying, grading and packing records for each lot. See
              {" "}<a href="https://www.giwmscdnone.gov.np/media/app/public/6/posts/1706524945_89.pdf#page=48">Nepal’s 2017–2021 large cardamom strategy, Box 7</a> for historical context.
              {" "}For India’s broader cardamom group, view World Bank WITS
              {[2023,2024,2025].map(year=><span key={year}> · <a href={"https://wits.worldbank.org/trade/comtrade/en/country/IND/year/"+year+"/tradeflow/Imports/partner/ALL/product/090830"}>{year}</a></span>)}.
              Calendar years and HS 1988/92 code 090830 cover a different product group. No combined market share is shown.</li>}
          </ol>
          <p>References checked 14 December 2026. Current clearance and orders remain unverified.</p>
          <p lang="ne">खरिदकर्तासँग गुणस्तर, प्याकिङ र अस्वीकृतिको प्रक्रिया लिखित रूपमा माग्नुहोस्। पठाउनुअघि आवश्यक कागजात सम्बन्धित निकायसँग पुष्टि गर्नुहोस्।</p>
        </details>}
        {flow==="import" ? <Scenario key={row.sourceReleaseId+code} row={row}/> :
          <p>Before shipping, confirm specifications with an importer and verify current destination rules and certificates with the relevant authorities. A past shipment establishes no buyer commitment.</p>}
      </> : <p>No validated record for this selection. Missing coverage does not imply zero. <span lang="ne">तथ्याङ्क उपलब्ध छैन। यसलाई शून्य नमान्नुहोस्।</span></p>}
    </div>
    {crop && <p><a href={"/api/production?geoId=district:tanahu&cropId="+crop}>Historical Tanahu crop observations · JSON</a> · <a href="/districts/tanahu">District tables</a>.
      Crop production differs in scope, year or form. No national supply gap is inferred.</p>}
    <h3>Reported windows · प्रतिवेदन अवधि</h3>
    <p>Each row runs from Shrawan through the month shown. These periods overlap. Never add them or treat differences as individual months.</p>
    <div className="scroll" tabIndex={0}><table>
      <caption>HS {code} · {flow} · validated national totals · Nepal Customs</caption>
      <thead><tr><th scope="col">FY · BS</th><th scope="col">Window</th><th scope="col">kg</th><th scope="col">NPR</th><th scope="col">XLSX</th></tr></thead>
      <tbody>{releases.map(r=>{
        const found=series.find(x=>x.sourceReleaseId===r.sourceReleaseId);
        return <tr key={r.sourceReleaseId}><th scope="row">{r.referencePeriod.labelBS}</th><td>{r.referencePeriod.window}</td>
          {found?<><td>{fmt(found.quantity,3)}</td><td>{fmt(found.value,0)}</td>
            <td><a href={found.sourceUrl}>{found.sourceLocator}</a></td></>:<td colSpan={3}>Unavailable · उपलब्ध छैन</td>}</tr>;
      })}</tbody>
    </table></div>
    <p>Matching four-month windows are shown separately. Growth remains unavailable until the HS edition and product coverage are confirmed.</p>
    <p lang="ne">यी सञ्चित विवरण हुन्। फरक अवधिका तथ्याङ्क नजोड्नुहोस्। अघिल्लो वर्षसँग वृद्धि दर पुष्टि भएको छैन।</p>
    <p lang="ne">भन्सारमा घोषित मूल्य किसानको बिक्री मूल्य होइन। चार महिनाको विवरणलाई पूरा वर्षसँग तुलना नगर्नुहोस्।</p>
  </section>;
}
