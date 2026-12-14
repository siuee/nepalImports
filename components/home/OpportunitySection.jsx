import {explain,questions} from "@/lib/analytics/questions.mjs";
import {answer} from "@/lib/analytics/leads.mjs";
import Link from "next/link";

const leads = [
  ["Drying ginger", "अदुवा सुकाउने", "What share of fresh weight meets a buyer’s dried grade? Measure a batch before comparing prices.", "/products/dried-ginger-sutho"],
  ["Storage", "भण्डारण", "Do growers report losses at harvest? Check seasonal volumes, existing capacity, power and buyer commitments.", "/#market"],
  ["Local supply", "स्थानीय आपूर्ति", "Can growers supply the required form and grade in the months buyers need it? Ask for dated delivery records.", "/districts/tanahu"]
];

export function OpportunitySection() {
  return <section className="opp-section" id="opportunity">
    <div className="section-eyebrow">Research questions · थप अध्ययन</div>
    <h2 className="section-title">Opportunities to investigate</h2>
    <p>These questions need local evidence before any investment decision.</p>
    <section className="evidence-panel">
      <h3>Follow the evidence · प्रमाण र अर्को कदम</h3>
      {["maize","cardamom"].map(topic=>{
        const lead=answer(topic);
        if (!lead.facts.length) return <p key={topic}>Evidence unavailable · प्रमाण अपुग</p>;
        return <details key={topic}>
          <summary>{lead.question} <span lang="ne">{lead.local}</span></summary>
          {lead.facts.map(r=><p key={r.sourceReleaseId}>
            {r.flow ? "Nepal · "+r.flow+" · HS "+r.hsCode+" · "+r.form : "Tanahu district · "+r.name+" production"}
            {" · FY "}{r.referencePeriod.labelBS} · {(r.quantity??r.production).toLocaleString("en-US",{maximumFractionDigits:3})} {r.quantityUnit??r.productionUnit}
            {" · "}<a href={r.sourceUrl}>{r.sourceLocator}</a> · {r.verification}
          </p>)}
          <p>{lead.limitation}</p><p>{lead.action}</p>
          <Link href={topic==="maize"?"/trade?hsCode=10059000&period=fiscal_year":"/trade?hsCode=09083110&flow=export&period=fiscal_year"}>Inspect trade rows →</Link>
          {topic==="maize" && <> · <Link href="/municipalities/40702">Check Byas evidence →</Link></>}
        </details>;
      })}
      <h3>Common questions · बारम्बार सोधिने प्रश्न</h3>
      {Object.keys(questions).map(id=>{
        const en=explain(id), ne=explain(id,"ne");
        return <details key={id}><summary>{en.question} · <span lang="ne">{ne.question}</span></summary>
          {en.facts.map((f,i)=><p key={f.id}>{f.referencePeriod} · {f.text}<br/>
            <span lang="ne">{ne.facts[i].text}</span><br/>
            <small><a href={f.sourceUrl}>{f.sourceLocator}</a> · {f.verification.replaceAll("_"," ")}</small></p>)}
          <p>{en.explanation}</p><p lang="ne">{ne.explanation}</p>
          <Link href={en.link}>Check the evidence · विवरण हेर्नुहोस् →</Link>
        </details>;
      })}
      <p lang="ne">खरिदकर्ता वा भण्डारण सेवाको विवरण नहुँदैमा बजार वा सेवा छैन भन्न मिल्दैन।</p>
    </section>
    <div className="opp-grid">{leads.map(([title,ne,question,url]) =>
      <Link key={title} className="opp-card-link" href={url}>
        <article className="opp-card">
          <div className="opp-product">{title}</div>
          <div className="opp-nepali" lang="ne">{ne}</div>
          <p>{question}</p>
        </article>
      </Link>)}</div>
  </section>;
}
