/** Locale-aware paths. Dependency-free (proxy, server and client). */
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

/** Splits "/ml/yesterday" into { locale: "ml", path: "/yesterday" }; unprefixed paths are English. */
export const splitLocale = (pathname: string): { locale: Locale; path: string } => {
  const [, first = "", ...rest] = pathname.split("/");
  return isLocale(first) ? { locale: first, path: `/${rest.join("/")}` } : { locale: DEFAULT_LOCALE, path: pathname || "/" };
};

/** Paths that exist only once, without a language: API routes and files (sitemap.xml, feed.xml, images). */
const isUnlocalizedPath = (path: string): boolean => path.startsWith("/api/") || /\/[^/?#]+\.[a-z0-9]+(?:[?#]|$)/i.test(path);

/**
 * Adds the locale prefix to an internal path ("/yesterday" → "/ml/yesterday", "/" → "/ml").
 * English paths, external URLs, anchors, API routes and files are returned unchanged.
 */
export const localizePath = (locale: Locale, href: string): string => {
  if (locale === DEFAULT_LOCALE || !href.startsWith("/") || href.startsWith("//") || isUnlocalizedPath(href)) return href;
  const { path } = splitLocale(href);
  if (path === "/") return `/${locale}`;
  return path.startsWith("/?") || path.startsWith("/#") ? `/${locale}${path.slice(1)}` : `/${locale}${path}`;
};
