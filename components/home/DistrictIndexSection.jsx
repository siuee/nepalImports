import Link from "next/link";
import { DISTRICTS } from "@/data/db";

const byProvince = Object.entries(
  DISTRICTS.reduce((groups, d) => {
    (groups[d.province] ??= []).push(d);
    return groups;
  }, {})
);

/** Plain links to every district page, for readers who skip the map and for crawlers. */
export function DistrictIndexSection() {
  return (
    <section className="section" id="districts">
      <div className="section-header">
        <div>
          <div className="section-eyebrow">Browse by province</div>
          <h2 className="section-title">
            All {DISTRICTS.length} <span className="italic">Districts</span>
          </h2>
        </div>
      </div>
      {byProvince.map(([province, districts]) => (
        <div key={province}>
          <h3 className="crops-list-title">{province} Province</h3>
          {districts.map((d) => (
            <Link key={d.slug} href={`/districts/${d.slug}`} className="crop-tag">
              {d.name}
            </Link>
          ))}
        </div>
      ))}
    </section>
  );
}
