import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { fontClasses } from "@/lib/fonts";
import { SITE_URL, site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: site.seo.homeTitle, template: `%s | ${site.seo.titleSuffix}` },
  description: site.seo.homeDescription,
  keywords: site.seo.keywords,
  applicationName: site.name,
  openGraph: { siteName: site.name, type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image" },
  verification: process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : undefined,
};

export const viewport: Viewport = {
  themeColor: site.colors.brand,
  width: "device-width",
  initialScale: 1,
};

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en-IN" className={fontClasses}>
    <body>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Header />
      <div className="shell">
        <main id="main">{children}</main>
      </div>
      <Footer />
    </body>
  </html>
);

export default RootLayout;
