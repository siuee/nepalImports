import Link from "next/link";

const leads = [
  ["Drying ginger", "अदुवा सुकाउने", "What share of fresh weight meets a buyer’s dried grade? Measure a batch before comparing prices.", "/products/dried-ginger-sutho"],
  ["Storage", "भण्डारण", "Do growers report losses at harvest? Check seasonal volumes, existing capacity, power and buyer commitments.", "/#market"],
  ["Local supply", "स्थानीय आपूर्ति", "Can growers supply the required form and grade in the months buyers need it? Ask for dated delivery records.", "/districts/tanahu"]
];

export function OpportunitySection() {
  return <section className="opp-section" id="opportunity">
    <div className="section-eyebrow">Research questions · थप अध्ययन</div>
    <h2 className="section-title">Opportunities to investigate</h2>
    <p>These questions need local evidence before any investment decision.</p>
    <div className="opp-grid">{leads.map(([title,ne,question,url]) =>
      <Link key={title} className="opp-card-link" href={url}>
        <article className="opp-card">
          <div className="opp-product">{title}</div>
          <div className="opp-nepali" lang="ne">{ne}</div>
          <p>{question}</p>
        </article>
      </Link>)}</div>
  </section>;
}
