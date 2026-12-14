import Link from "next/link";
import { dataStatus } from "@/lib/prices/status.mjs";
export const dynamic = "force-dynamic";
export const metadata = {title:"Data sources",alternates:{canonical:"/data-sources"}};

export default async function Sources() {
  const {markets,sources,yearbook,customs,pilot} = await dataStatus();
  return <main className="section" style={{paddingTop:120}}>
    <h1 className="section-title">Data sources · तथ्याङ्कका स्रोत</h1>
    <p>Market checks are scheduled daily at 05:00 UTC. Actual timing varies. Publication times are unknown.
      These records describe saved releases. Direct checks without storage do not appear here.</p>
    <Link className="crop-tag" href="/methodology">Methodology</Link>
    <Link className="crop-tag" href="/api/data-status">Status JSON</Link>
    <h2>Customs · selected imports and exports</h2>
    {customs.map(r => <p key={r.sourceReleaseId} className="district-insight">
      <a href={r.sourceUrl}>FY {r.referencePeriod.labelBS} · {r.referencePeriod.window} (XLSX)</a>
      {" · "}{r.rows} records · {r.verification} · Retrieved {r.retrievedAt}</p>)}
    <h2>Tanahu evidence · तनहुँ</h2>
    <section className="evidence-panel">
      {pilot.production.map(r=><p key={r.rawHash}><a href={r.sourceUrl}>FY {r.referencePeriod.labelBS} · Ministry report</a> · {r.rows} district crop rows · {r.verification} · retrieved {r.retrievedAt}</p>)}
      <p><a href="/api/municipalities">NSO 2021/22</a> · {pilot.census.facts} estimates across {pilot.census.localities} municipalities. <a href="/municipalities/40702">View Byas</a></p>
      <p><a href="/api/climate?station=0817">ERA5 grid</a> · {pilot.climate.days} days · {pilot.climate.referencePeriod.start} to {pilot.climate.referencePeriod.end}</p>
      <p><a href="/api/soil?point=damauli-public">Public NARC query</a> · model date unavailable · {pilot.model.qualityFlags.join(", ").replaceAll("_"," ")}</p>
      <p>Global crop references · {pilot.cropReferences} · locally approved rules · {pilot.locallyReviewed} · pending review</p>
    </section>
    <h2>Historical records</h2>
    <p className="district-insight"><a href={yearbook.sourceUrl}>{yearbook.source}</a> · FY {yearbook.referencePeriod.labelBS}
      {" · "}{yearbook.tradeRows} import rows (Table 11.2).
      Checked {yearbook.retrievedOn} UTC. {yearbook.validationScope}</p>
    <h2>Wholesale boards · थोक बजार</h2>
    {markets.map(m => <details key={m.id} className="district-insight">
      <summary>{m.name} · {m.state.replaceAll("_"," ")} · {m.referenceDate || "No saved date"}</summary>
      <p>Rows {m.count ?? "unknown"} · Unmapped {m.unmapped ?? "unknown"} · Parser {m.parser || "unknown"}</p>
      <p>Last attempt {m.lastAttempt || "unknown"} · Last confirmed retrieval {m.lastSuccess || "unknown"}</p>
      <p>{m.error || ""}</p><a href={m.url}>Open market source →</a>
    </details>)}
    <h2>Coverage and references</h2>
    {sources.map(s => <p className="district-insight" key={s.id}><a href={s.url}>{s.name}</a> · {s.scope} · {s.mode.replaceAll("_"," ")}</p>)}
  </main>;
}
