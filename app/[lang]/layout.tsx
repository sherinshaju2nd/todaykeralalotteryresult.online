import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import BackToTop from "@/components/BackToTop";
import Footer from "@/components/Footer";
import Header, { NAV_LINKS } from "@/components/Header";
import NavLink from "@/components/NavLink";
import { fontClasses } from "@/lib/fonts";
import { LOCALES, LOCALE_META, isLocale } from "@/lib/i18n/config";
import { getLocale, setRequestLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { getScriptFontClass } from "@/lib/i18n/scriptFonts";
import { t } from "@/lib/i18n/t";
import { WEEKLY_LOTTERIES } from "@/lib/lotteries";
import { SITE_URL, lotteryPath, site } from "@/lib/site";
import "../globals.css";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

/** One static copy of every page per language. */
export const generateStaticParams = (): { lang: string }[] => LOCALES.map((lang) => ({ lang }));

export const generateMetadata = async ({ params }: LayoutProps): Promise<Metadata> => {
  const locale = setRequestLocale((await params).lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t(site.seo.homeTitle), template: `%s | ${site.seo.titleSuffix}` },
    description: t(site.seo.homeDescription),
    keywords: site.seo.keywords,
    applicationName: site.name,
    creator: site.name,
    publisher: site.name,
    formatDetection: { telephone: false, address: false, email: false },
    // Let search results show the full snippet and the large share image.
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    openGraph: { siteName: site.name, type: "website", locale: LOCALE_META[locale].ogLocale },
    twitter: { card: "summary_large_image" },
    verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
  };
};

export const viewport: Viewport = {
  themeColor: site.colors.brand,
  width: "device-width",
  initialScale: 1,
};

/** Internal path in the language of the page being rendered. */
const local = (href: string): string => localizePath(getLocale(), href);

/** The lotteries as a standing side index, like the tabs of a register (sites with layout.sidebar). */
const Sidebar = () => (
  <aside className="sidebar" aria-label={t("Lotteries by day")}>
    <p className="sidebar-head">{t("Weekly lotteries")}</p>
    <ul>
      {WEEKLY_LOTTERIES.map(({ code, name, day }) => (
        <li key={code}>
          <NavLink href={local(lotteryPath(code))}>
            <span>{t(name)}</span>
            <span className="sidebar-day">{t(day)}</span>
          </NavLink>
        </li>
      ))}
    </ul>
    <p className="sidebar-head">{t("More")}</p>
    <ul>
      {NAV_LINKS.map(({ href, label }) => (
        <li key={href}>
          <NavLink href={local(href)}>{t(label)}</NavLink>
        </li>
      ))}
    </ul>
  </aside>
);

/** Thumb-reach navigation on phones (sites with layout.bottomNav). */
const BottomNav = () => (
  <nav className="bottom-nav" aria-label={t("Quick links")}>
    <NavLink href={local("/")}>{t("Home")}</NavLink>
    <NavLink href={local("/yesterday")}>{t("Yesterday")}</NavLink>
    <NavLink href={local("/check-ticket")}>{t("Check")}</NavLink>
    <NavLink href={local("/results")}>{t("Results")}</NavLink>
    <NavLink href={local("/schedule")}>{t("Days")}</NavLink>
  </nav>
);

const RootLayout = async ({ children, params }: LayoutProps) => {
  const { lang } = await params;
  // Only real languages get a page; anything else (a stray file-like path) is a 404.
  if (!isLocale(lang)) notFound();
  const locale = setRequestLocale(lang);
  return (
    <html lang={LOCALE_META[locale].hreflang} className={`${fontClasses} ${getScriptFontClass(locale)}`.trim()}>
      <body>
        <a className="skip-link" href="#main">
          {t("Skip to content")}
        </a>
        <Header />
        <div className="shell">
          {site.layout.sidebar ? <Sidebar /> : null}
          <main id="main">{children}</main>
        </div>
        <Footer />
        {site.layout.bottomNav ? <BottomNav /> : null}
        <BackToTop label={t("Back to top")} />
      </body>
    </html>
  );
};

export default RootLayout;
