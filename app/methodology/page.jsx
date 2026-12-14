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
    <p>A monthly summary needs at least 15 distinct days of the same wholesale quote. The 25th percentile takes rank ⌈days / 4⌉ in ascending order. No gaps are filled. A board comparison subtracts the second published average from the first on the same date and unit.</p>
    <p lang="ne">मासिक सारांशका लागि एउटै उपज र एकाइको कम्तीमा १५ दिनको मूल्य चाहिन्छ। छुटेका दिनको मूल्य अनुमान गरिँदैन।</p>
    <h2>Trade and production · व्यापार र उत्पादन</h2>
    <p className="district-insight">Compare identical fiscal windows and product forms. National imports may include feed or processing inputs.
      Paddy and milled rice cannot be compared by weight without a documented recovery factor.
      Confirm local quality, timing, storage and access before proposing import substitution.</p>
    <h2>Location · स्थान</h2>
    <p className="district-insight">Map points are approximate. Modeled weather describes a grid at a particular time.
      District production provides historical context. Neither establishes field suitability.
      <span lang="ne">जिल्लाको उत्पादनले तपाईंको खेतमा पनि उही नतिजा आउँछ भन्ने देखाउँदैन।</span></p>
    <section className="evidence-panel">
      <h2>What the calculations mean · गणना विधि</h2>
      <details><summary>Market history · बजार मूल्यको अभिलेख</summary>
        <p>We use one accepted daily average per exact product, market and unit. A calendar month needs at least 15 observed days to show a median and range. This coverage rule limits sparse summaries. It cannot establish a recurring season. We leave missing days blank.</p>
      </details>
      <details><summary>Declared value and concentration · भन्सार मूल्य</summary>
        <p>Customs publishes thousands of rupees. We multiply by 1,000 before rounding. Partner value shares use unrounded source values. HHI adds the squares of these shares as fractions. We reconcile totals within one sheet pair and never count the same country's value twice.</p>
        <p>Each trade share divides the code's declared value by the all-goods total in the same report and direction. Repeated year-to-date totals overlap. A historical crop yield uses published production and the table's area definition, including productive area where specified.</p>
        <p>For the selected records only, value divided by reported kilograms describes a border declaration. Net weight basis and HS edition await confirmation. The physical scenario uses extra saleable kilograms divided by reported imports. It caps the overlap at the original amount.</p>
      </details>
      <details><summary>Municipality, soil and climate · स्थानीय तह, माटो र हावापानी</summary>
        <p>NSO sample estimates include 95% confidence intervals. An administrative code identifies a municipality, without locating a field. A public NARC point stays separate from any laboratory input. EcoCrop pH intervals describe global reference conditions. The crop check requires local review before it can recommend a variety.</p>
        <p>We checked every Nepal-time day from 1991 through 2020. For each calendar month we average daily temperature and divide total precipitation by the number of years. The ERA5 grid and the soil query use different public coordinates.</p>
        <p lang="ne">नमुना गणनामा अनिश्चितता हुन्छ। सार्वजनिक बिन्दुको अनुमानलाई खेतको माटो परीक्षण मान्न मिल्दैन।</p>
      </details>
    </section>
    <Link className="crop-tag" href="/data-sources">Source status</Link>
    <a className="crop-tag" href="https://github.com/siuee/nepalImports/issues/new">Report a correction with a public source and period</a>
    <p>Reports are public and require review. Omit private locations and personal information.</p>
  </main>;
}
