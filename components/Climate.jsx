import c from "@/data/damauli-climate.json";

export function Climate() {
  return <section className="evidence-panel">
    <h2>Damauli climate · दमौलीको हावापानी</h2>
    <p>1991–2020 · ERA5 reanalysis near <a href={c.stationUrl}>DHM station 0817</a>. This model grid at {c.latitude}°N, {c.longitude}°E can miss conditions on a nearby slope or valley floor.</p>
    <p lang="ne">यी पुराना मोडेलमा आधारित औसत हुन्। खेतको तापक्रम, आजको मौसम वा सिँचाइको उपलब्धता फरक हुन सक्छ।</p>
    <div className="scroll" tabIndex={0}><table><caption>Gregorian months · Nepal time · {c.days.toLocaleString("en-US")} days checked</caption>
      <thead><tr><th scope="col">Month</th><th scope="col">Mean °C</th><th scope="col">Mean monthly precipitation (mm)</th><th scope="col">Days</th></tr></thead>
      <tbody>{c.months.map(r=><tr key={r.month}><th scope="row">{new Date(Date.UTC(2000,r.month-1,1)).toLocaleString("en-US",{month:"short",timeZone:"UTC"})}</th>
        <td>{r.meanCelsius.toFixed(1)}</td><td>{r.meanPrecipitationMm.toFixed(1)}</td><td>{r.days}</td></tr>)}</tbody>
    </table></div>
    <small>Monthly summaries derived from <a href={c.sourceUrl}>Open-Meteo / ERA5</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · retrieved {c.retrievedAt.slice(0,10)} UTC · <a href="/api/climate?station=0817">Method and digest</a></small>
  </section>;
}
