import { PhysicalScenario } from "./PhysicalScenario";
import { yearbook,trade } from "@/lib/sources/yearbook.mjs";

import { production } from "@/lib/sources/production.mjs";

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
  const periods=[...new Set(production.map(r=>r.fiscalYear))];
  return <>
    <p>Historical ministry figures checked against the printed yield. Crop groups cover the district. They do not predict a field’s harvest.</p>
    <p lang="ne">यी पुराना तथ्याङ्क तनहुँ जिल्लाभरिका हुन्। यिनबाट व्यास नगरपालिकाको उत्पादन वा तपाईंको खेतको उब्जनी तय गर्न सकिँदैन।</p>
    {periods.map(period=>{
      const rows=production.filter(r=>r.fiscalYear===period);
      const {labelBS,labelAD}=rows[0].referencePeriod;
      return <details key={period} className="evidence-panel" open={period===periods[0]}>
        <summary>FY {labelBS} BS ({labelAD}) · {rows.length} crop groups · बाली समूह</summary>
        <div className="scroll" tabIndex={0}>
          <table className="evidence-table"><caption>Tanahu · तनहुँ · Statistical Information on Nepalese Agriculture {labelBS}</caption>
            <thead><tr>{["Crop · बाली","Area · क्षेत्रफल (ha)","Production · उत्पादन (t)","Yield · उत्पादकत्व (t/ha)","Source · तालिका"].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{rows.map(r=><tr key={r.cropId}>
              <th scope="row">{r.name} · <span lang="ne">{r.nepali}</span></th>
              <td>{number(r.area)}{r.totalArea!=null && <>* / {number(r.totalArea)} total</>}</td>
              <td>{number(r.production)}</td><td>{r.publishedYield.toFixed(2)}</td>
              <td><a href={r.sourceUrl+"#page="+r.page}>{r.table} · PDF {r.page}</a></td>
            </tr>)}</tbody>
          </table>
        </div>
        <a href={"/api/production?geoId=district:tanahu&fiscalYear="+period}>Source fields · JSON</a>
      </details>;
    })}
    <p>* Productive hectares / total hectares. Other area definitions are unspecified. Yields use the first area shown. Do not add these rows to estimate farmland.</p>
    <p lang="ne">* उत्पादन दिने क्षेत्रफल / कुल क्षेत्रफल। सबै क्षेत्रफल जोडेर जिल्लाको खेतीयोग्य जमिन निकाल्न मिल्दैन।</p>
    <p>In FY 2080/81 the district sum exceeds Gandaki’s published subtotal by one tonne each for maize and wheat. Cause unknown. Barley failed the yield check in both reports.</p>
    <PhysicalScenario />
  </>;
}
