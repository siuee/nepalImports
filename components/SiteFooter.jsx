import Link from "next/link";

export function SiteFooter() {
  return (
    <footer>
      <div>
        <div className="footer-brand">
          कृषि<span>Nepal</span>
        </div>
        <div className="footer-desc">
          Explore national trade, local research questions and wholesale market evidence.
        </div>
      </div>
      <div>
        <div className="footer-col-title">Explore</div>
        <div className="footer-links">
          <Link href="/#map">District Map</Link>
          <Link href="/#products">Products Database</Link>
          <Link href="/#market">Kalimati Prices</Link>
        </div>
      </div>
      <div>
        <div className="footer-col-title">Evidence</div>
        <div className="footer-links">
          <Link href="/sitemap.xml">Sitemap</Link>
          <Link href="/methodology">Methodology</Link>
          <Link href="/data-sources">Source status</Link>
        </div>
      </div>
      <div>
        <div className="footer-col-title">Resources</div>
        <div className="footer-links">
          <a href="https://narc.gov.np" target="_blank" rel="noopener noreferrer">
            NARC
          </a>
          <a href="https://tepc.gov.np" target="_blank" rel="noopener noreferrer">
            TEPC
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} कृषि Nepal Intelligence Platform</span>
        <span><a href="https://github.com/siuee/nepalImports/issues/new">Report a correction</a></span>
      </div>
    </footer>
  );
}
