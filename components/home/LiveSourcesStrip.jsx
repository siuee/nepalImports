"use client";
import { usePulse } from "./usePulse";

export function LiveSourcesStrip() {
  const data = usePulse();
  const fx = data?.forex;
  const usd = fx?.rates?.USD;
  const k = data?.kalimati;
  const w = data?.kathmanduWeather;
  return <section className="live-strip" aria-label="Source observations">
    <div className="live-strip-inner">
      {[
        ["NRB · Selling rate", usd && ("NPR " + usd.nprForQuote + " per " + usd.unit + " USD"), fx?.publishedDate, fx?.sourceUrl],
        ["Kalimati · Wholesale", k && (k.count + " board rows · " + k.freshness), k?.referenceDate, k?.sourceUrl],
        ["Open-Meteo · Modeled weather", w && ("Kathmandu map point · " + w.temperatureC + " °C"), w && (w.time + " NPT"), w?.sourceUrl],
      ].map(([title,value,date,url]) => <article className="live-card" key={title}>
        <h3 className="live-card-title">{title}</h3>
        <p className="live-card-stat">{value ?? (data === null ? "Loading…" : "Unavailable · उपलब्ध छैन")}</p>
        {date && <p className="live-card-date">{date} · validated response</p>}
        <a className="live-card-link" href={url || "/data-sources"}>Source details →</a>
      </article>)}
    </div>
  </section>;
}
