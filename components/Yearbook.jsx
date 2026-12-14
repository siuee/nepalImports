import { PhysicalScenario } from "./PhysicalScenario";
import { yearbook,trade,production } from "@/lib/sources/yearbook.mjs";

const number = n => n.toLocaleString("en-US");
function Citation({table}) {
  const {labelBS,labelAD} = yearbook.referencePeriod;
  return <p className="charts-live-note">
    Historical · FY {labelBS} BS ({labelAD}) · Selected rows checked against the report ·{" "}
    <a className="source-link" href={yearbook.sourceUrl}>{yearbook.source} · Table {table}</a>
  </p>;
}

export function TradeTable() {
  const peak = Math.max(...trade.map(r => r.value));
  return <>
    <Citation table="11.2" />
    <div style={{overflowX:"auto"}}>
      <table className="evidence-table">
        <caption>National imports, fresh or chilled · ताजा वा चिस्याइएका वस्तुको आयात</caption>
        <thead><tr><th scope="col">Product · वस्तु</th><th scope="col">HS</th>
          <th scope="col">Quantity (kg)</th><th scope="col">Import value (NPR)</th></tr></thead>
        <tbody>{trade.map(r => <tr key={r.hsCode}>
          <th scope="row">{r.name} · <span lang="ne">{r.nepali}</span></th>
          <td><a className="source-link" href={"/api/trade?hsCode="+r.hsCode}>{r.hsCode}</a></td>
          <td>{number(r.quantity)}</td>
          <td>{number(r.value)}<div className="opp-track" aria-hidden="true">
            <div className="opp-fill" style={{width:100*r.value/peak+"%"}} /></div></td>
        </tr>)}</tbody>
      </table>
    </div>
    <p>Bars compare value within this selection. The report lists thousands of rupees.
      Onions and shallots share a code. The table cannot isolate onions, identify individual buyers or explain why a shipment was imported.</p>
  </>;
}

export function TanahuProduction() {
  return <>
    <Citation table="1.5 · TANAHU" />
    <div className="district-stats-grid">{production.map(r =>
      <div className="dst" key={r.cropId}>
        <h2>{r.name} · <span lang="ne">{r.nepali}</span></h2>
        <p>Reported area · {number(r.area)} ha</p>
        <p>Production · {number(r.production)} t</p>
        <p>Published yield · {r.publishedYield.toFixed(2)} t/ha</p>
      </div>)}</div>
    <p className="district-insight">For each crop, district production sums to one tonne more than the Gandaki subtotal.
      The reason is unknown. The report labels area without specifying harvested area.
      These district figures cannot establish Byas output or field suitability.</p>
    <p lang="ne">यी पुराना तथ्याङ्क तनहुँ जिल्लाभरिका हुन्। यिनबाट व्यास नगरपालिकाको उत्पादन वा तपाईंको खेतको उब्जनी तय गर्न सकिँदैन।</p>
    <PhysicalScenario />
    <a className="crop-tag" href="/api/production?geoId=district:tanahu">View source fields</a>
  </>;
}
