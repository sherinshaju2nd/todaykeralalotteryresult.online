/** Site settings plus the URL and SEO helpers built on them. Server only. */
import type { Metadata } from "next";
import { site } from "@/sites/config";
import { ALL_LOTTERIES, getLotteryByCode, type Lottery } from "./lotteries";

export { site };

export const SITE_URL = (process.env.SITE_URL ?? `https://${site.domain}`).replace(/\/+$/, "");

export const CONTACT_EMAIL = process.env.CONTACT_EMAIL ?? `contact@${site.domain}`;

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

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

/** The 1200×630 share image (app/opengraph-image.jpg), named explicitly so every page carries it. */
const SHARE_IMAGE = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: `${site.name} logo` };

/** Metadata for an inner page: canonical URL, Open Graph and Twitter card. */
export const pageMetadata = ({ title, description, path, noindex = false }: PageMetaInput): Metadata => ({
  title,
  description,
  alternates: { canonical: absoluteUrl(path) },
  robots: noindex ? { index: false, follow: true } : undefined,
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
