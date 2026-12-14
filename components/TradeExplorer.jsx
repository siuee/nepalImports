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

export default function TradeExplorer({rows,initial,direction}) {
  const [code,setCode]=useState(initial),[flow,setFlow]=useState(direction),[period,setPeriod]=useState("fiscal_ytd");
  const products=[...new Map(rows.map(r=>[r.hsCode,r])).values()];
  const product=products.find(r=>r.hsCode===code);
  const row=rows.find(r=>r.hsCode===code && r.flow===flow && r.referencePeriod.type===period);
  const other=rows.find(r=>r.hsCode===code && r.flow!==flow && r.sourceReleaseId===row?.sourceReleaseId);
  const balance=other && (flow==="export"?1:-1)*(Number(row.rawValue)-Number(other.rawValue))*1000;
  return <section className="evidence-panel">
    <div className="evidence-grid">
      <label>Product · वस्तु<select value={code} onChange={e=>setCode(e.target.value)}>
        {products.map(r=><option key={r.hsCode} value={r.hsCode}>{r.name} · {r.form} · {r.nepali}</option>)}</select></label>
      <label>Trade · व्यापार<select value={flow} onChange={e=>setFlow(e.target.value)}>
        <option value="import">Import · आयात</option><option value="export">Export · निर्यात</option></select></label>
      <label>Period · अवधि<select value={period} onChange={e=>setPeriod(e.target.value)}>
        <option value="fiscal_ytd">2083/84 · Shrawan–Kartik</option>
        <option value="fiscal_year">2082/83 · Full year</option></select></label>
    </div>
    <div aria-live="polite">
      <h2>{product.name} · {product.form} · HS {code}</h2>
      {row ? <>
        <p>FY {row.referencePeriod.labelBS} · {row.referencePeriod.window} · {row.referencePeriod.months} months · validated against partner rows</p>
        <h3>{fmt(row.quantity,3)} kg · NPR {fmt(row.value,0)}</h3>
        <p>Rounded quantities and values. Declared border value per reported kg · NPR {fmt(row.declaredNprPerKg)}.</p>
        {other && <p>Exports less imports for this code and period · NPR {fmt(balance,0)}.</p>}
        <p>These are national declarations. They cannot establish local demand, farm prices or obtainable export revenue.</p>
        <div className="scroll" tabIndex={0}><table><caption>{flow==="export"?"Destinations":"Suppliers"} · share of declared value</caption>
          <thead><tr>{["Country","kg","NPR","Share","Source row"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>{row.partners.map(p=><tr key={p.partner}><th scope="row">{p.partner}</th>
            <td>{fmt(p.quantity,3)}</td><td>{fmt(p.value,0)}</td><td>{p.valueShare==null?"—":fmt(100*p.valueShare,3)+"%"}</td>
            <td><a href={row.sourceUrl}>{p.sourceLocator.split("!")[1]}</a></td></tr>)}</tbody></table></div>
        <p>Partner value concentration (HHI) · {fmt(row.hhi,4)}. A value closer to one means more trade with fewer partners.</p>
        <small><a href={row.sourceUrl}>Nepal Customs XLSX · {row.sourceLocator}</a> · partner sheet {row.partners[0].sourceLocator.split("!")[0]} · retrieved {row.retrievedAt.slice(0,10)} UTC</small>
        <p><a href={"/api/trade?sourceId=np-customs&hsCode="+code+"&flow="+flow+"&periodType="+period} download="nepal-trade.json">Record, raw units and sources (JSON)</a></p>
        {flow==="import" ? <Scenario key={row.sourceReleaseId+code} row={row}/> :
          <p>Before shipping, confirm specifications with an importer and verify current destination rules and certificates with the relevant authorities. A past shipment establishes no buyer commitment.</p>}
      </> : <p>No validated record for this selection. Missing coverage does not imply zero. <span lang="ne">तथ्याङ्क उपलब्ध छैन। यसलाई शून्य नमान्नुहोस्।</span></p>}
    </div>
    <p>Only selected codes are covered. Year-on-year growth is unavailable because the windows differ and the HS edition needs confirmation.</p>
    <p lang="ne">भन्सारमा घोषित मूल्य किसानको बिक्री मूल्य होइन। चार महिनाको विवरणलाई पूरा वर्षसँग तुलना नगर्नुहोस्।</p>
  </section>;
}
