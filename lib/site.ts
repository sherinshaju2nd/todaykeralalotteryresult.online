/** Site settings plus the URL and SEO helpers built on them. Server only. */
import type { Metadata } from "next";
import { site } from "@/sites/config";
import { ALL_LOTTERIES, getLotteryByCode, type Lottery } from "./lotteries";

export { site };

/**
 * Canonical origin. The www host is the one the domain serves (the bare domain redirects to it),
 * so canonical tags, the sitemap and share URLs all use it.
 */
export const SITE_URL = (process.env.SITE_URL ?? `https://www.${site.domain}`).replace(/\/+$/, "");

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL ?? `contact@${site.domain}`;

/**
 * Who runs the site, shown on the about, contact and privacy pages when set, for example
 * OPERATOR_NAME="A. Name" and OPERATOR_LOCATION="Kochi, Kerala, India". Left empty, the pages
 * say the site is privately run.
 */
export const OPERATOR = [process.env.OPERATOR_NAME, process.env.OPERATOR_LOCATION]
  .map((value) => value?.trim())
  .filter(Boolean)
  .join(", ");

/** Date the terms, privacy policy and disclaimer were last changed (YYYY-MM-DD). */
export const LEGAL_UPDATED = "2026-12-17";

export const absoluteUrl = (path = "/"): string => `${SITE_URL}${path === "/" ? "" : path}`;

/** "/karunya-jackpot-result" (and "/karunya-jackpot-result/2026-12-16" with a date). */
export const lotteryPath = (code: string, date?: string): string => {
  const lottery = getLotteryByCode(code);
  const base = `/${lottery?.slug ?? code.toLowerCase()}${site.slugSuffix}`;
  return date ? `${base}/${date}` : base;
};

/** Resolves a URL segment back to its lottery. Only this site's own URL pattern is accepted. */
export const lotteryFromSegment = (segment: string): Lottery | undefined => {
  const value = decodeURIComponent(segment).toLowerCase();
  if (!value.endsWith(site.slugSuffix)) return undefined;
  const slug = value.slice(0, value.length - site.slugSuffix.length);
  return ALL_LOTTERIES.find((lottery) => lottery.slug === slug);
};

export const fillTemplate = (template: string, values: Record<string, string>): string =>
  Object.entries(values)
    .reduce((text, [key, value]) => text.replaceAll(`{${key}}`, value), template)
    .replace(/\s{2,}/g, " ")
    .trim();

/** <link rel="alternate"> to the results feed, added to every page. */
export const FEED_ALTERNATE = { "application/rss+xml": `${SITE_URL}/feed.xml` };

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  /** Use the title as written, without the " | Site name" suffix (for titles that already name the site). */
  absoluteTitle?: boolean;
}

/** The 1200×630 share image (app/opengraph-image.jpg), named explicitly so every page carries it. */
const SHARE_IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: `${site.name} logo` };

/** Metadata for an inner page: canonical URL, Open Graph and Twitter card. */
export const pageMetadata = ({
  title,
  description,
  path,
  noindex = false,
  absoluteTitle = false,
}: PageMetaInput): Metadata => ({
  title: absoluteTitle ? { absolute: title } : title,
  description,
  alternates: { canonical: absoluteUrl(path), types: FEED_ALTERNATE },
  // Only set when a page must stay out of the index; otherwise the site-wide rule applies.
  ...(noindex ? { robots: { index: false, follow: true } } : {}),
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    siteName: site.name,
    type: "website",
    locale: "en_IN",
    images: [SHARE_IMAGE],
  },
  twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE] },
});

/** WebPage structured data for a result page: what it is, when it is about, and its speakable parts. */
export const webPageSchema = ({
  path,
  title,
  description,
  date,
}: {
  path: string;
  title: string;
  description: string;
  /** YYYY-MM-DD the page's content is about (the draw date). */
  date?: string;
}) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      url: absoluteUrl(path),
      name: title,
      description,
      inLanguage: "en-IN",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      primaryImageOfPage: absoluteUrl("/opengraph-image.jpg"),
      ...(date ? { datePublished: date, dateModified: date } : {}),
      speakable: { "@type": "SpeakableSpecification", cssSelector: [".first", ".prose p"] },
    },
  ],
});
