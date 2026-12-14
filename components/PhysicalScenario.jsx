"use client";
import { useState } from "react";
import { productionTonnes,recoveredKg } from "@/lib/analytics/physical.mjs";

function parse(raw) {
  return /^\d+(?:\.\d{1,6})?$/.test(raw) ? Number(raw) : null;
}

export function PhysicalScenario({drying=false}) {
  const [a,setA] = useState("");
  const [b,setB] = useState("");
  const result = (drying ? recoveredKg : productionTonnes)(parse(a),parse(b));
  return <section className="district-insight">
    <h2>{drying ? "Drying recovery" : "Production scenario"} · <span lang="ne">आफ्नो अनुमान</span></h2>
    <p>{drying ? "Use a measured test batch. Recovery is the dried weight as a percentage of fresh weight."
      : "Enter your own area and assumed yield. Historical district yield may differ from your field."}</p>
    <label>{drying ? "Fresh input (kg)" : "Harvested area (ha)"}
      <input className="search-bar" inputMode="decimal" value={a} onChange={e => setA(e.target.value)} />
    </label>
    <label>{drying ? "Recovery (0–100%)" : "Your assumed yield (t/ha)"}
      <input className="search-bar" inputMode="decimal" value={b} onChange={e => setB(e.target.value)} />
    </label>
    <output aria-live="polite">{result === null ? "Enter both valid quantities." :
      "Illustrative output · " + result.toLocaleString("en-US",{maximumSignificantDigits:8}) + (drying ? " kg dried" : " tonnes")}</output>
    <p>Calculated from your entries only. No forecast or income estimate. <span lang="ne">यो उत्पादन वा आम्दानीको पूर्वानुमान होइन।</span></p>
    <button type="button" className="filter-btn" onClick={() => { setA(""); setB(""); }}>Clear</button>
  </section>;
}
