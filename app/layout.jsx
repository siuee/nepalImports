import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CustomCursor } from "@/components/CustomCursor";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteNav } from "@/components/SiteNav";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://nepal-imports.vercel.app";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "कृषि Nepal — Nepal Agriculture Intelligence",
    template: "%s | कृषि Nepal",
  },
  description:
    "Explore farming in all 77 districts of Nepal: crops, climate, soil, import dependence, Kalimati wholesale prices and export product guides.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "कृषि Nepal",
  },
  twitter: {
    card: "summary_large_image",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <CustomCursor />
        <div className="app-shell">
          <SiteNav />
          {children}
          <SiteFooter />
        </div>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
