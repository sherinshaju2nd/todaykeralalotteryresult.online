import Link from "next/link";
import type { SiteConfig } from "@/sites/config";

/** The site's mark, drawn as inline SVG so it stays sharp and needs no image request. */
const Mark = ({ site }: { site: SiteConfig }) => {
  const { brand, brandDark, accent, paper, ink } = site.colors;
    return (
      <svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true">
        <rect width="48" height="48" rx="13" fill={brand} />
        <rect x="8" y="14" width="32" height="26" rx="6" fill="#fff" />
        <rect x="15" y="8" width="4" height="10" rx="2" fill={paper} />
        <rect x="29" y="8" width="4" height="10" rx="2" fill={paper} />
        <circle cx="24" cy="28" r="7" fill="none" stroke={brand} strokeWidth="2.6" />
        <path d="M24 23.5V28h4" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
};

const Logo = ({ site }: { site: SiteConfig }) => (
  <Link className="logo" href="/" aria-label={`${site.name} home`}>
    <Mark site={site} />
    <span className="logo-text">{site.name}</span>
  </Link>
);

export default Logo;
