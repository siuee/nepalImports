"use client";
import { useState } from "react";
import { productionTonnes,recoveredKg,compareOutput } from "@/lib/analytics/physical.mjs";

function parse(raw) {
  return /^\d+(?:\.\d{1,6})?$/.test(raw) ? Number(raw) : null;
}

export function PhysicalScenario({drying=false}) {
  const [a,setA] = useState("");
  const [b,setB] = useState("");
  const [baseline,setBaseline] = useState("");
  const comparison = !drying && compareOutput(parse(a),parse(baseline),parse(b));
  const fmt = value=>value.toLocaleString("en-US",{maximumSignificantDigits:8});
  const result = (drying ? recoveredKg : productionTonnes)(parse(a),parse(b));
  return <section className="district-insight">
    <h2>{drying ? "Drying recovery" : "Production scenario"} · <span lang="ne">आफ्नो अनुमान</span></h2>
    <p>{drying ? "Use a measured test batch. Recovery is the dried weight as a percentage of fresh weight."
      : "Enter your own area and assumed yield. Historical district yield may differ from your field."}</p>
    <label>{drying ? "Fresh input (kg)" : "Harvested area (ha)"}
      <input className="search-bar" inputMode="decimal" value={a} onChange={e => setA(e.target.value)} />
    </label>
    {!drying && <label>Optional baseline yield for the same crop and area · आधार उत्पादकत्व (t/ha)
      <input className="search-bar" inputMode="decimal" value={baseline} onChange={e=>setBaseline(e.target.value)}/>
    </label>}
    <label>{drying ? "Recovery (0–100%)" : "Your assumed yield (t/ha)"}
      <input className="search-bar" inputMode="decimal" value={b} onChange={e => setB(e.target.value)} />
    </label>
    <output aria-live="polite">{result === null ? "Enter both valid quantities." :
      "Illustrative output · " + result.toLocaleString("en-US",{maximumSignificantDigits:8}) + (drying ? " kg dried" : " tonnes")}</output>
    {comparison && <p aria-live="polite">Baseline · आधार {fmt(comparison.baseline)} t · Scenario · अनुमान {fmt(comparison.scenario)} t · Change · फरक {fmt(comparison.delta)} t</p>}
    {!drying && <p>Keep product form and season the same. Confirm land and water availability separately. <span lang="ne">उही बाली र सिजनको तुलना गर्नुहोस्। पानी र जग्गा उपलब्ध छ कि छैन जाँच्नुहोस्।</span></p>}
    <p>Calculated from your entries only. No forecast or income estimate. <span lang="ne">यो उत्पादन वा आम्दानीको पूर्वानुमान होइन।</span></p>
    <button type="button" className="filter-btn" onClick={() => { setA(""); setB(""); setBaseline(""); }}>Clear</button>
  </section>;
}
