"use client";
import {useState} from "react";

export function History({board}) {
  const items = board.items.filter(r=>r.catalogMatch);
  const [report,setReport] = useState(null);
  const [busy,setBusy] = useState(false);
  if (!items.length) return null;
  async function load(e) {
    e.preventDefault();
    const form=new FormData(e.currentTarget);
    const {commodityId,unit}=items[Number(form.get("row"))];
    setBusy(true);
    setReport(null);
    try {
      const q=new URLSearchParams({market:board.market.id,commodityId,unit,month:form.get("month")});
      const response=await fetch("/api/prices/history?"+q);
      setReport(response.ok ? await response.json() : {error:true});
    } catch {setReport({error:true});}
    finally {setBusy(false);}
  }
  return <details className="evidence-panel">
    <summary>Monthly wholesale history · <span lang="ne">मासिक थोक मूल्य</span></summary>
    <form onSubmit={load} onChange={()=>setReport(null)}>
      <fieldset disabled={busy}>
        <label>Product · उपज<select name="row">{items.map((r,i)=>
          <option key={i} value={i}>{r.commodity} · {r.englishLabel} / {r.unit}</option>)}</select></label>
        <label>Gregorian month · इस्वी महिना<input type="month" required name="month" defaultValue={board.referenceDate.slice(0,7)} max={board.referenceDate.slice(0,7)}/></label>
        <button>Check history · हेर्नुहोस्</button>
      </fieldset>
    </form>
    <div aria-live="polite">{busy ? "Checking…" : report?.error ? "Archive unavailable · अभिलेख उपलब्ध छैन।" :
      report && <><p>{report.observedDays} of {report.calendarDays} days with this quote. Missing dates remain blank.</p>
      <p>{report.covered ? "Median daily average NPR "+report.statistics.median+" / "+report.unit+
        " · range "+report.statistics.low+"–"+report.statistics.high+" · 25th percentile "+report.lowerQuartile+" (nearest rank)" :
        "Fewer than 15 days. Too few for a monthly summary. मासिक सारांशका लागि तथ्याङ्क अपुग छ।"}</p>
      {report.data.map(r=><p key={r.referenceDate}>{r.referenceDate} · {r.commodity} · NPR {r.average}/{report.unit} · <a className="source-link" href={report.sources[0]}>{r.sourceLocator}</a></p>)}
      <p>No seasonal pattern or farm income can be inferred. <a className="source-link" href="/methodology">How this works</a></p></>}
    </div>
  </details>;
}
