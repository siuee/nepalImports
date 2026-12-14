import {Census} from "@/components/Census";
import {PublicEvidence,RegionalQuotes} from "@/components/PublicEvidence";
import { TanahuProduction } from "@/components/Yearbook";
import Link from "next/link";
import { DISTRICTS } from "@/data/db";
import { districtBySlug } from "@/lib/catalog";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return DISTRICTS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const d = districtBySlug[slug];
  if (!d) return { title: "District not found" };
  const title = `${d.name} Agriculture Profile — Nepal`;
  const description = `Agricultural data availability and field checks in ${d.name}, ${d.province}.`;
  return {
    title,
    description,
    keywords: [d.name, d.province, "Nepal district", "agriculture", "crops Nepal"],
    openGraph: {
      title,
      description,
      type: "article",
    },
    alternates: {
      canonical: `/districts/${slug}`,
    },
  };
}

export default async function DistrictPage({ params }) {
  const { slug } = await params;
  const d = districtBySlug[slug];
  if (!d) notFound();

  return (
    <main className="section" style={{ paddingTop: 120 }}>
      <h1 className="district-name">{d.name}</h1>
      <div className="district-province">{d.province} Province</div>
      {d.id === "tanahu" ? <><Census/><h2>District production · जिल्लाको उत्पादन</h2><TanahuProduction /><PublicEvidence/><RegionalQuotes/></> : <div className="district-insight">
        District production, harvested area and irrigation coverage are awaiting verification.
        National border records cannot tell us how much a district consumes.
        <p lang="ne">जिल्लाको उत्पादन र सिँचाइसम्बन्धी तथ्याङ्क पुष्टि हुन बाँकी छ। आफ्नो खेतको माटो परीक्षण गराउनुहोस्।</p>
      </div>}
      <h2 className="crops-list-title">Before choosing a crop</h2>
      <p>Ask the local agriculture office about varieties grown in your season, water supply and soil testing.
        Compare the field’s drainage and elevation with those of nearby growers.</p>
      <p className="climate-soil"><a href="https://soil.narc.gov.np/">NARC soil map</a> · Modeled estimates cannot replace a test of your field.</p>
      <Link href="/#products" className="crop-tag">Browse product profiles</Link>
      <Link href="/data-sources" className="crop-tag">Check coverage</Link>
      <p style={{ marginTop: 32, color: "var(--t3)" }}>
        <Link href="/#map" style={{ color: "var(--purple)" }}>
          ← Back to interactive map
        </Link>
      </p>
    </main>
  );
}
