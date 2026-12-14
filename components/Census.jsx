"use client";
import {useState} from "react";
import {censusSource,municipalities,resolveMunicipality} from "@/lib/sources/tanahu.mjs";
import {FieldCheck} from "./FieldCheck";

const format=n=>n.toLocaleString("en-US");
export function Census({initial="40702",fixed=false}) {
  const [id,setId]=useState("municipality:"+initial);
  const location=resolveMunicipality(id);
  return <section id="local" className="evidence-panel">
    <div className="section-eyebrow">Gandaki / Tanahu · गण्डकी / तनहुँ</div>
    <h2>Agriculture in {location.name} · {location.nepali}</h2>
    {!fixed && <label>Municipality · स्थानीय तह
      <select value={id} onChange={e=>setId(e.target.value)}>
        {municipalities.map(m=><option key={m.code} value={m.geoId}>{m.name} · {m.nepali} · {m.code}</option>)}
      </select>
    </label>}
    <p>2021/22 sample census · historical estimates, with 95% confidence intervals. The farm population includes people in farm households. It does not count jobs.</p>
    <div className="scroll" tabIndex={0}>
      <table><caption>{location.name} · {location.kind} municipality</caption>
        <thead><tr><th scope="col">Indicator</th><th scope="col">Estimate</th><th scope="col">95% interval</th><th scope="col">Table</th></tr></thead>
        <tbody>{location.facts.map((r,i)=><tr key={r.id}><th scope="row">{r.label}<br/><small lang="ne">{r.local}</small></th>
          <td>{format(r.estimate)} {r.unit}</td><td>{format(r.low)}–{format(r.high)} {r.unit}</td><td>M{i+1}</td></tr>)}</tbody>
      </table>
    </div>
    <p>Arable area is a land-use category. Subtracting it from holding area cannot tell us how much land lies idle. Irrigation coverage is unverified here.</p>
    <p lang="ne">यी कृषि गणनाका पुराना अनुमान हुन्। यी दुई क्षेत्रफलको फरकलाई बाँझो जग्गा मान्न मिल्दैन।</p>
    <small><a href={censusSource.sourceUrl}>NSO technical report (June 2024)</a> · Appendix 2 · Tanahu row {location.serial} · transcription checked · <a href={censusSource.codeSource}>Official code {location.code}</a> · <a href={"/api/municipalities?geoId="+id}>Data and standard errors</a></small>
    {!fixed && <p><a href={"/municipalities/"+location.code}>Open {location.name} profile →</a></p>}
    <FieldCheck key={id} location={location}/>
  </section>;
}
