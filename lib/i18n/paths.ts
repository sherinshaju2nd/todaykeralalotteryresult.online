/** Paths. Dependency-free (proxy, server and client). */
import { DEFAULT_LOCALE, type Locale } from "./config";

/** Splits the internal "/en/yesterday" into { locale: "en", path: "/yesterday" }; public paths have no prefix. */
export const splitLocale = (pathname: string): { locale: Locale; path: string } => {
  const [, first = "", ...rest] = pathname.split("/");
  return first === DEFAULT_LOCALE ? { locale: DEFAULT_LOCALE, path: `/${rest.join("/")}` } : { locale: DEFAULT_LOCALE, path: pathname || "/" };
};

/** Internal path for a page. English (the only language) has no prefix, so paths are returned unchanged. */
export const localizePath = (_locale: Locale, href: string): string => href;
