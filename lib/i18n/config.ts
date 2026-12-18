/**
 * Site language. The site is English only; these helpers stay so pages share one setup.
 * Dependency-free (runs in proxy.ts, server and client code).
 */
export const LOCALES = ["en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE = "en" satisfies Locale;

export const isLocale = (value: string | null | undefined): value is Locale =>
  (LOCALES as readonly string[]).includes(value ?? "");

export interface LocaleMeta {
  /** <html lang>. */
  hreflang: string;
  /** Tag for Intl date formatting. */
  intl: string;
  /** JSON-LD inLanguage. */
  bcp47: string;
  /** Open Graph locale (og:locale). */
  ogLocale: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { hreflang: "en", intl: "en-GB", bcp47: "en-IN", ogLocale: "en_IN" },
};

/** Language prefixes the site used to serve (/ml/..., /ta/...): now 308-redirected to English. */
export const REMOVED_LOCALES = ["ml", "ta", "hi", "te", "kn", "bn"] as const;
