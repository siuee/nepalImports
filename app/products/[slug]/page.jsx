import { ProductDetailTabs } from "@/components/ProductDetailTabs";
import { PRODUCTS } from "@/data/db";
import { productBySlug } from "@/lib/catalog";
import { notFound } from "next/navigation";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = productBySlug[slug];
  if (!p) return { title: "Product not found" };
  const title = `${p.name} — Product profile`;
  const description = `${p.nepali} · Research questions for ${p.name} in Nepal.`;
  return {
    title,
    description,
    keywords: [p.name, p.category, "Nepal agriculture", p.nepali, "agriculture Nepal"],
    openGraph: {
      title,
      description,
      type: "article",
    },
    alternates: {
      canonical: `/products/${slug}`,
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const raw = productBySlug[slug];
  if (!raw) notFound();

  return (
    <main className="section" style={{ paddingTop: 120 }}>
      <ProductDetailTabs product={raw} />
    </main>
  );
}
