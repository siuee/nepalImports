import {weekly,dhmIndex} from "@/lib/sources/weekly.mjs";
import model from "@/data/damauli-soil.json";
import market from "@/data/kawasoti-selection.json";
import {Climate} from "./Climate";

const properties={
  ph:["Soil pH","Acidity affects how plants access nutrients."],
  organic_matter:["Organic matter","Helps explain water retention and soil structure."],
  total_nitrogen:["Total nitrogen","The amount available to plants can differ."],
  p2o5:["Phosphate as P₂O₅","Check the extraction method before interpreting root nutrition."],
  potassium:["Potassium","Relevant to water regulation. The chemical reporting basis needs confirmation."],
  zinc:["Zinc","Confirm test method before assessing this micronutrient."],
  boron:["Boron","Both deficiency and excess can matter."]
};

export function PublicEvidence() {
  return <>
    <section className="evidence-panel">
      <h2>Damauli soil model · दमौलीको माटोको मोडेल</h2>
      <p>One public point at {model.query.lat}°N, {model.query.lon}°E from the <a href={model.stationUrl}>DHM station list</a>. The estimates apply only to this query. The model date, depth and resolution are unavailable.</p>
      <p lang="ne">यो एउटा सार्वजनिक स्थानको अनुमान हो। तपाईंको खेतको परीक्षण वा नगरपालिकाको औसत होइन।</p>
      <details><summary>View modeled properties · माटोका गुण</summary>
        {Object.entries(properties).map(([id,[name,meaning]])=>{
          const r=model.fields[id];
          return <p key={id}><strong>{name} · {r.value??"Unavailable"} {id!=="ph" && r.unit}</strong> — {meaning}</p>;
        })}
        {!model.textureUsable && <p>Sand, silt and clay failed the consistency check. Texture is excluded. Confirm drainage and compaction in the field.</p>}
        <p>Ask a soil laboratory to check the field before making nutrient decisions. No application rates are inferred.</p>
      </details>
      <small><a href={model.sourceUrl}>NARC model</a> · retrieved {model.retrievedAt.slice(0,10)} UTC · independent verification pending · <a href="/api/soil?point=damauli-public">Raw units and quality flags</a></small>
    </section>
    <section className="evidence-panel">
      <h2>Station observations · मौसम केन्द्रको विवरण</h2>
      <p>{weekly.referencePeriod.start} – {weekly.referencePeriod.end} · १८–२४ मंसिर २०८३ · Tanahu stations</p>
      <div className="scroll" tabIndex={0}><table>
        <caption>Historical week · weekly rainfall and ranges of daily temperatures</caption>
        <thead><tr><th scope="col">Station · केन्द्र</th><th scope="col">Rain · वर्षा (mm)</th>
          <th scope="col">Daily high · अधिकतम (°C)</th><th scope="col">Daily low · न्यूनतम (°C)</th></tr></thead>
        <tbody>{weekly.data.map(r=><tr key={r.station}><th scope="row">{r.station} · {r.nepali}</th>
          <td>{r.rainfallMm}</td><td>{r.dailyMaxRange.join("–")}</td><td>{r.dailyMinRange.join("–")}</td></tr>)}</tbody>
      </table></div>
      <p><a href={weekly.sourceUrl+"#page=8"}>DHM · Gandaki · PDF p. 8</a> · issued {weekly.issueDate} · transcription checked · <a href="/api/climate?scope=tanahu-weekly">JSON</a></p>
      <p>Past observations cannot tell you when to irrigate. No active advisory has been verified. <a href={dhmIndex}>Check DHM bulletins</a>.</p>
      <p lang="ne">यो बितेको साताको विवरण हो। यसबाट खेतमा सिँचाइ गर्ने समय वा आगामी मौसम तय गर्न मिल्दैन।</p>
    </section>
    <Climate/>
  </>;
}

export function RegionalQuotes() {
  return <section className="evidence-panel">
    <h2>Gandaki wholesale example · गण्डकीको थोक बजार</h2>
    <p>{market.market.name} · {market.referenceDate} · {market.dateNepali}. A historical regional board outside Tanahu. These are wholesale quotes per kilogram.</p>
    {market.items.map(r=><p key={r.commodityId}><strong>{r.englishLabel} · {r.commodity}</strong> · NPR {r.minimum}–{r.maximum}/kg · average {r.average} · {r.sourceLocator}</p>)}
    <small><a href={market.sourceUrl}>AMPIS Kawasoti</a> · validated selection · {market.items.length} mapped out of {market.boardRowCount} · retrieved {market.fetchedAt.slice(0,10)} UTC. The board changes daily.</small>
    <p lang="ne">यो कावासोतीको पुरानो थोक मूल्य हो। तनहुँमा किसानले पाउने मूल्य फरक पर्न सक्छ।</p>
    <a href="/#market">Check dated market boards</a>
  </section>;
}
