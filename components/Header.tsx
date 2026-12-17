import Link from "next/link";
import Logo from "./Logo";
import { site } from "@/lib/site";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/yesterday", label: "Yesterday" },
  { href: "/results", label: site.nav.results },
  { href: "/check-ticket", label: site.nav.check },
  { href: "/schedule", label: site.nav.schedule },
  { href: "/lotteries", label: site.nav.lotteries },
  { href: "/bumper", label: "Bumper" },
];

const Header = () => (
  <header className="site-header">
    <div className="wrap header-inner">
      <Logo site={site} />
      <nav className="site-nav" aria-label="Main">
        {NAV_LINKS.map(({ href, label }) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
    </div>
  </header>
);

export default Header;
