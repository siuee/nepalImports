"use client";

import { PhysicalScenario } from "./PhysicalScenario";
import Link from "next/link";
import { useState } from "react";

// Review prompts only. No inferred agronomic or legal classification.
function researchQuestion(p) {
  if ([12,13,14,15,16,18,29].includes(p.id))
    return "Check species identification, conservation status, safety and collection and trade permissions with the relevant authorities. No harvesting recommendation is offered.";
  if (p.category === "honey" || p.id === 26)
    return "Check forage, bee health, product safety, traceability and applicable rules with a local specialist.";
  if (p.category === "dairy") return "Ask about feed and water access, veterinary support, hygiene, cold storage and buyer specifications.";
  if (p.category === "mushroom") return "Verify species, substrate, hygiene and temperature control with a qualified grower.";
  if (p.id === 2) return "Weigh fresh ginger before drying and the saleable dried batch afterwards. Ask the buyer for the required moisture and grade before comparing quotes.";
  if (p.id === 30) return "Separate grape production from wine processing. Check licensing and food safety requirements before considering processing or sales.";
  if (["processed","oil","tea"].includes(p.category) || /powder|blend|oil|coffee/i.test(p.name))
    return "Separate raw and processed forms. Confirm input supply, measured recovery, quality requirements, storage and applicable permits.";
  return "Check the variety and planting season with local extension staff. Confirm water, drainage and soil test results before planting.";
}

export function ProductDetailTabs({ product: p }) {
  const [tab,setTab] = useState("Evidence");
  return <article>
    <h1 className="modal-product-name">{p.emoji} {p.name}</h1>
    <p className="modal-nepali" lang="ne">{p.nepali}</p>
    <div className="modal-tabs">
      {["Evidence", "Market", "Local checks"].map(t => <button type="button" key={t}
        className={tab === t ? "modal-tab-btn active" : "modal-tab-btn"} aria-pressed={tab === t}
        onClick={() => setTab(t)}>{t}</button>)}
    </div>
    <div className="modal-tab-pane active">
      {tab === "Evidence" && <>
        {p.slug === "large-cardamom" ? <Link className="crop-tag" href="/trade?hsCode=09083110">Whole large cardamom · imports and exports</Link> : <>
        <p>Verified imports, production and field suitability are unavailable for this exact product form.</p>
        <p lang="ne">यस वस्तुको आयात, उत्पादन र स्थानीय उपयुक्तताबारे पुष्टि भएको जानकारी उपलब्ध छैन।</p></>}
        {p.slug === "dried-ginger-sutho" && <Link className="crop-tag" href="/trade?hsCode=09101110">Fresh ginger context only · excludes dried ginger</Link>}
        <p className="district-insight">{researchQuestion(p)}</p>
      </>}
      {tab === "Market" && <>
        <p>No approved price match. Compare the same grade, origin, unit and processing stage. A wholesale quote cannot establish a producer’s income.</p>
        <Link className="crop-tag" href="/#market">Browse market boards</Link>
      </>}
      {tab === "Local checks" && <>
        <p>{researchQuestion(p)}</p>
        {p.slug === "dried-ginger-sutho" && <PhysicalScenario drying />}
        <p>Ask for dated purchase records and quality specifications. Check transport, storage and rejection conditions before relying on a buyer.</p>
        <Link className="crop-tag" href="/#map">District profiles</Link>
      </>}
    </div>
    <Link className="crop-tag" href="/#products">← All products</Link>
    <Link className="crop-tag" href="/methodology">Methods and limitations</Link>
  </article>;
}
