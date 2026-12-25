const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nepal-imports.vercel.app";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "कृषि Nepal",
  alternateName: "Krishi Nepal",
  url: `${siteUrl.replace(/\/$/, "")}/`,
};

/** Tells search engines the site's name. Home page only. */
export function WebSiteJsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
