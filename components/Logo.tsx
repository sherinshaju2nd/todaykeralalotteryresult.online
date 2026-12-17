import Link from "next/link";
import { LOGO } from "@/lib/brand";
import type { SiteConfig } from "@/sites/config";

/** Header logo: the badge at a small size with the site name beside it, linking home. */
const Logo = ({ site }: { site: SiteConfig }) => (
  <Link className="logo" href="/" aria-label={`${site.name} home`}>
    {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size local file, no optimiser needed */}
    <img
      className="logo-mark"
      src={LOGO.small}
      width={LOGO.smallWidth}
      height={LOGO.smallHeight}
      alt=""
      decoding="async"
      fetchPriority="high"
    />
    <span className="logo-text">{site.name}</span>
  </Link>
);

export default Logo;
