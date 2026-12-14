"use client";
import {useState} from "react";
import markets from "@/data/ampisMarkets.json";
import {compareQuotes} from "@/lib/analytics/quotes.mjs";

export function MarketComparison({board}) {
  const [second,setSecond]=useState(null);
  const [busy,setBusy]=useState(false);
  const rows=compareQuotes(board,second);
  async function compare(e) {
    e.preventDefault();
    const market=new FormData(e.currentTarget).get("market");
    setBusy(true);
    setSecond(null);
    try {
      const response=await fetch("/api/prices?source=ampis&market="+encodeURIComponent(market));
      const next=response.ok?await response.json():null;
      setSecond(next?.market?.id===market && next?.ok?next:{error:true});
    } catch {setSecond({error:true});} finally {setBusy(false);}
  }
  if(board.sourceId!=="np-ampis") return null;
  return <details className="evidence-panel">
    <summary>Compare wholesale boards · थोक मूल्य तुलना</summary>
    <form onSubmit={compare} onChange={()=>setSecond(null)}>
      <fieldset disabled={busy}>
        <label>Compare {board.market.name} with · अर्को बजार
          <select name="market">{markets.filter(m=>m.id!==board.market.id).map(m=>
            <option key={m.id} value={m.id}>{m.name} · {m.nepali}</option>)}</select>
        </label>
        <button type="submit">Compare · तुलना गर्नुहोस्</button>
      </fieldset>
    </form>
    <div aria-live="polite">{busy?"Checking…":second?.error?"No validated second board · दोस्रो बजारको विवरण उपलब्ध छैन":second && <>
      <p><a href={board.sourceUrl}>{board.market.name}</a> · {board.referenceDate} ({board.freshness}) /{" "}
        <a href={second.sourceUrl}>{second.market.name}</a> · {second.referenceDate} ({second.freshness}) · AMPIS</p>
      {!rows.length?<p>No matching dates and variants · मिति र उपजको प्रकार मिलेन।</p>:
        <div className="scroll" tabIndex={0}><table>
          <caption>Published wholesale averages · NPR per listed unit · validated</caption>
          <thead><tr><th scope="col">Product · उपज</th><th scope="col">{board.market.name}</th><th scope="col">{second.market.name}</th><th scope="col">First minus second · फरक</th></tr></thead>
          <tbody>{rows.map(({left,other,difference})=><tr key={left.commodity+left.unit}>
            <th scope="row">{left.commodity} · {left.englishLabel} / {left.unit}</th>
            <td><a href={board.sourceUrl} title={left.sourceLocator}>{left.average}</a></td>
            <td><a href={second.sourceUrl} title={other.sourceLocator}>{other.average}</a></td><td>{difference}</td>
          </tr>)}</tbody>
        </table></div>}
      <p>Same dated label, variant and unit. Quality within the label and sales volumes remain unknown. Transport, handling and losses are excluded.</p>
      <p lang="ne">एउटै मिति, नाम र एकाइका औसत थोक मूल्यको फरक हो। यसबाट नाफा वा किसानले पाउने मूल्य थाहा हुँदैन।</p>
    </>}</div>
  </details>;
}
