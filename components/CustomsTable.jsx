import { customsRecords } from "@/lib/sources/customsRecords.mjs";

const number = n => n.toLocaleString("en-US");
export function CustomsTable() {
  return <section>
    <h3>Fresh or chilled onions and shallots · <span lang="ne">प्याज र साना प्याज (स्यालट)</span></h3>
    <p>Customs reports these together. The shorter period covers only the opening months.
      Compare the same months before drawing a conclusion about growth.</p>
    <div className="district-stats-grid">
      {customsRecords.map(r => <article className="dst" key={r.sourceReleaseId}>
        <div className="section-eyebrow">{r.referencePeriod.type === "fiscal_year" ? "Complete fiscal year · पूरा वर्ष" : "Fiscal year to date · चार महिना"}</div>
        <h3>FY {r.referencePeriod.labelBS} · {r.referencePeriod.window}</h3>
        <p>{number(r.quantity)} kg</p>
        <p>NPR {number(r.value)} · rounded import value</p>
        <details><summary>Suppliers · आपूर्तिकर्ता</summary>
          {r.partners.map(p => <p key={p.partner}>{p.partner} · {number(p.quantity)} kg · NPR {number(p.value)}<br />
            <small style={{overflowWrap:"anywhere"}}>{p.sourceLocator}</small></p>)}
        </details>
        <p>Validated against partner rows · HS {r.hsCode}</p>
        <a className="source-link" href={r.sourceUrl} style={{overflowWrap:"anywhere"}}>Nepal Customs (XLSX) · {r.sourceLocator}</a>
      </article>)}
    </div>
    <p lang="ne">चार महिनाको आयात र पूरा वर्षको आयातलाई सोझै तुलना गरेर वृद्धि दर निकाल्न मिल्दैन।</p>
    <p>To investigate local supply, ask wholesalers which months they need deliveries, what grades they accept and how much stock can be stored.</p>
    <a className="crop-tag" href="/api/trade?hsCode=07031000&sourceId=np-customs">View original units and release details</a>
  </section>;
}
