import { DISTRICTS, PRODUCTS } from "@/data/db";

export function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg" />
      <div className="hero-content">
        <div className="hero-eyebrow">Nepal Agriculture Intelligence Platform</div>
        <h1 className="hero-title">
          Nepal&apos;s <span className="accent">Hidden</span>
          <br />
          Agricultural <span className="accent">Wealth</span>
          <span className="devnag">कृषि समृद्धि नेपाल — Agricultural Prosperity Nepal</span>
        </h1>
        <p className="hero-desc">
          Explore Nepal’s imports, check wholesale prices and find out what to verify locally before choosing a crop or investing in processing.
        </p>
        <div className="hero-stats">
          {[[DISTRICTS.length, "District profiles", "जिल्ला परिचय"], [PRODUCTS.length, "Product profiles", "वस्तु परिचय"]].map(([n,label,ne]) =>
            <div className="stat-item" key={label}>
              <div className="stat-number">{n}</div>
              <div className="stat-label">{label}</div>
              <div className="stat-nepali" lang="ne">{ne}</div>
            </div>)}
        </div>
        <div className="hero-cta">
          <a href="/#map" className="btn-primary">
            Explore the map
          </a>
          <a href="/#market" className="btn-outline">
            Wholesale prices
          </a>
        </div>
      </div>
    </section>
  );
}
