import { ProductDetailTabs } from "@/components/ProductDetailTabs";
import { PRODUCTS } from "@/data/db";
import { productBySlug } from "@/lib/catalog";
import { getGrowingGuide } from "@/lib/growingGuide";
import { getSoilData } from "@/lib/soilData";
import { notFound } from "next/navigation";

/** Shorten text to at most `max` characters, ending on a whole word. */
function clip(text, max) {
  if (text.length <= max) return text;
  const head = text.slice(0, max - 1);
  return `${head.slice(0, head.lastIndexOf(" "))}…`;
}

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = productBySlug[slug];
  if (!p) return { title: "Product not found" };
  const title = `Export ${p.name} from Nepal`;
  const description = clip(`${p.nepali} — ${p.insight}`, 155);
  return {
    title,
    description,
    keywords: [p.name, p.category, "Nepal export", p.nepali, "agriculture Nepal"],
    openGraph: {
      title,
      description,
      type: "article",
      images: ["/opengraph-image"],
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

  const product = getSoilData({ ...raw });
  const guide = getGrowingGuide(product);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Export ${product.name} from Nepal`,
    description: product.insight,
    url: `https://nepal-imports.vercel.app/products/${slug}`,
    about: {
      "@type": "Thing",
      name: product.name,
      alternateName: product.nepali,
    },
  };

  return (
    <main className="section" style={{ paddingTop: 120 }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailTabs product={product} guide={guide} />
    </main>
  );
}
