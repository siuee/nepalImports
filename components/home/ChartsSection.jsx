import { CustomsTable } from "@/components/CustomsTable";
import { TradeTable } from "@/components/Yearbook";
import Link from "next/link";

export function ChartsSection() {
  return <section id="charts" className="section charts-section">
    <div className="section-eyebrow">National trade · वैदेशिक व्यापार</div>
    <h2 className="section-title">What Nepal imports</h2>
    <Link className="crop-tag" href="/trade">Explore imports and exports · आयात र निर्यात</Link>
    <Link className="crop-tag" href="/districts/tanahu">Explore Tanahu · तनहुँ</Link>
    <CustomsTable />
    <h3>Earlier yearbook selection · ऐतिहासिक विवरण</h3>
    <TradeTable />
    <p className="charts-live-note">Total food imports remain unavailable. Customs publishes cumulative fiscal reports.
      For a year-to-date comparison, compare the same months across years. Adding consecutive reports would count earlier months twice.</p>
    <p lang="ne">भन्सारको राष्ट्रिय आयात तथ्याङ्कले कुनै जिल्लाको खपत वा किसानको आम्दानी देखाउँदैन।</p>
    <a className="crop-tag" href="https://customs.gov.np/content/1139/ftskkksss/">Customs · FY 2083/84 reports</a>
    <a className="crop-tag" href="https://customs.gov.np/content/450/foreign-trade-statistics-came-208-83/">Customs · FY 2082/83 reports</a>
    <Link className="crop-tag" href="/methodology">How to read trade data</Link>
  </section>;
}
