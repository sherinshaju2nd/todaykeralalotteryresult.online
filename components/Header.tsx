import InstallButton from "./InstallButton";
import Logo from "./Logo";
import MenuButton from "./MenuButton";
import NavLink from "./NavLink";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";
import { site } from "@/lib/site";

/** Main navigation. */
export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/yesterday", label: "Yesterday" },
  { href: "/results", label: site.nav.results },
  { href: "/check-ticket", label: site.nav.check },
  { href: "/schedule", label: site.nav.schedule },
  { href: "/lotteries", label: site.nav.lotteries },
  { href: "/bumper", label: "Bumper" },
];

/** Id of the menu, so the phone menu button can name what it opens. */
const NAV_ID = "site-nav";

/**
 * Site header. Phones get a slim bar that stays on screen (logo, menu button) with the
 * links in a drop-down panel; wider screens show the links in a row. The notice sits above the
 * header so it scrolls away instead of staying with the bar.
 */
const Header = () => (
  <>
    {site.layout.notice ? (
      <p className="site-notice">
        {t("This is an independent website. The Kerala State Lotteries Department's official site is a different one.")}
      </p>
    ) : null}
    <header className="site-header">
      <div className="wrap header-inner">
        <Logo site={site} />
        <nav className="site-nav" id={NAV_ID} aria-label={t("Main")}>
          {NAV_LINKS.map(({ href, label }) => (
            <NavLink key={href} href={localizePath(getLocale(), href)}>
              {t(label)}
            </NavLink>
          ))}
          <InstallButton label={t("Install as an app")} />
        </nav>
        <div className="header-tools">
          <MenuButton controls={NAV_ID} labels={{ open: t("Menu"), close: t("Close menu") }} />
        </div>
      </div>
    </header>
  </>
);

export default Header;
