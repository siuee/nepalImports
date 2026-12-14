import Link from "next/link";
export const metadata = {title:"Methodology",alternates:{canonical:"/methodology"}};
export default function Methods() {
  return <main className="section" style={{paddingTop:120}}>
    <h1 className="section-title">How to read the evidence</h1>
    <h2>Source dates · तथ्याङ्कको मिति</h2>
    <p className="district-insight">The reference date describes the observation. Retrieval records when we checked it.
      Validated means that source and format checks passed. A saved release can still be historical.
      A missing value is unknown. <span lang="ne">तथ्याङ्क उपलब्ध नहुनु र मान शून्य हुनु फरक कुरा हो।</span></p>
    <h2>Wholesale · थोक मूल्य</h2>
    <p className="district-insight">Each board reports a minimum, maximum and average in Nepalese rupees per listed unit.
      A piece or bundle has no assumed weight. We keep grades and origins separate.
      Prices alone cannot establish sales volume, buyer commitments or net income.</p>
    <h2>Trade and production · व्यापार र उत्पादन</h2>
    <p className="district-insight">Compare identical fiscal windows and product forms. National imports may include feed or processing inputs.
      Paddy and milled rice cannot be compared by weight without a documented recovery factor.
      Confirm local quality, timing, storage and access before proposing import substitution.</p>
    <h2>Location · स्थान</h2>
    <p className="district-insight">Map points are approximate. Modeled weather describes a grid at a particular time.
      District production provides historical context. Neither establishes field suitability.
      <span lang="ne">जिल्लाको उत्पादनले तपाईंको खेतमा पनि उही नतिजा आउँछ भन्ने देखाउँदैन।</span></p>
    <Link className="crop-tag" href="/data-sources">Source status</Link>
    <a className="crop-tag" href="https://github.com/siuee/nepalImports/issues/new">Report a correction with a public source and period</a>
    <p>Reports are public and require review. Omit private locations and personal information.</p>
  </main>;
}
