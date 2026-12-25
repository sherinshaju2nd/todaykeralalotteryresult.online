import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import BackToTop from "@/components/BackToTop";
import BottomBar, { type BarTab } from "@/components/BottomBar";
import Footer from "@/components/Footer";
import Header, { NAV_LINKS } from "@/components/Header";
import NavLink from "@/components/NavLink";
import PageMotion from "@/components/PageMotion";
import PrizeMotion from "@/components/PrizeMotion";
import { fontClasses } from "@/lib/fonts";
import { LOCALES, LOCALE_META, isLocale } from "@/lib/i18n/config";
import { getLocale, setRequestLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t } from "@/lib/i18n/t";
import { ALL_LOTTERIES, WEEKLY_LOTTERIES } from "@/lib/lotteries";
import { SITE_URL, lotteryPath, site } from "@/lib/site";
import "../globals.css";
import "../mobile.css";
import "../app.css";
import "../prize.css";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

/** Pages render under the internal /en segment. */
export const generateStaticParams = (): { lang: string }[] => LOCALES.map((lang) => ({ lang }));

export const generateMetadata = async ({ params }: LayoutProps): Promise<Metadata> => {
  const locale = setRequestLocale((await params).lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t(site.seo.homeTitle), template: `%s | ${site.seo.titleSuffix}` },
    description: t(site.seo.homeDescription),
    keywords: site.seo.keywords,
    applicationName: site.name,
    appleWebApp: { capable: true, title: site.shortName, statusBarStyle: "default" },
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
  // The colour of the app bar, so the phone's status bar continues it.
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  // Lets the bars reach the edges of phones with a notch or a home indicator.
  viewportFit: "cover",
};

/** Internal page path. */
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

/** Tabs of the phone bar. The camera button beside them is part of BottomBar. */
const barTabs = (): BarTab[] => [
  { href: local("/"), label: t("Home"), icon: "home" },
  { href: local("/check-ticket"), label: t("Check"), icon: "check" },
  {
    href: local("/lotteries"),
    label: t("Lotteries"),
    icon: "lotteries",
    also: [local("/bumper"), ...ALL_LOTTERIES.map(({ code }) => local(lotteryPath(code)))],
  },
  { href: local("/results"), label: t("Results"), icon: "results", also: [local("/yesterday")] },
];

const RootLayout = async ({ children, params }: LayoutProps) => {
  const { lang } = await params;
  // Only the internal /en segment renders; anything else (a stray file-like path) is a 404.
  if (!isLocale(lang)) notFound();
  const locale = setRequestLocale(lang);
  return (
    <html lang={LOCALE_META[locale].hreflang} className={fontClasses}>
      <body>
        <a className="skip-link" href="#main">
          {t("Skip to content")}
        </a>
        <Header />
        <div className="shell">
          {site.layout.sidebar ? <Sidebar /> : null}
          <main id="main">
            <PageMotion>{children}</PageMotion>
          </main>
        </div>
        <Footer />
        <BottomBar tabs={barTabs()} label={t("Quick links")} />
        <BackToTop label={t("Back to top")} />
        <PrizeMotion />
      </body>
    </html>
  );
};

export default RootLayout;
