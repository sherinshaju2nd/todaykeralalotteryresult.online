/**
 * Site languages. Dependency-free (runs in proxy.ts, server and client code).
 * English is the default and is served without a path prefix; every other language lives
 * under /{locale}/... with the same (English) slugs.
 */
export const LOCALES = ["en", "ml", "ta", "hi", "te", "kn", "bn"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE = "en" satisfies Locale;

export const isLocale = (value: string | null | undefined): value is Locale =>
  (LOCALES as readonly string[]).includes(value ?? "");

export interface LocaleMeta {
  /** Name in its own script (language switcher). */
  nativeName: string;
  englishName: string;
  /** hreflang value and <html lang>. */
  hreflang: string;
  /** Tag for Intl date formatting. Digits stay 0-9 in every language (ticket numbers use them). */
  intl: string;
  /** JSON-LD inLanguage. */
  bcp47: string;
  /** Open Graph locale (og:locale). */
  ogLocale: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { nativeName: "English", englishName: "English", hreflang: "en", intl: "en-GB", bcp47: "en-IN", ogLocale: "en_IN" },
  ml: { nativeName: "മലയാളം", englishName: "Malayalam", hreflang: "ml", intl: "ml-IN-u-nu-latn", bcp47: "ml-IN", ogLocale: "ml_IN" },
  ta: { nativeName: "தமிழ்", englishName: "Tamil", hreflang: "ta", intl: "ta-IN-u-nu-latn", bcp47: "ta-IN", ogLocale: "ta_IN" },
  hi: { nativeName: "हिन्दी", englishName: "Hindi", hreflang: "hi", intl: "hi-IN-u-nu-latn", bcp47: "hi-IN", ogLocale: "hi_IN" },
  te: { nativeName: "తెలుగు", englishName: "Telugu", hreflang: "te", intl: "te-IN-u-nu-latn", bcp47: "te-IN", ogLocale: "te_IN" },
  kn: { nativeName: "ಕನ್ನಡ", englishName: "Kannada", hreflang: "kn", intl: "kn-IN-u-nu-latn", bcp47: "kn-IN", ogLocale: "kn_IN" },
  bn: { nativeName: "বাংলা", englishName: "Bengali", hreflang: "bn", intl: "bn-IN-u-nu-latn", bcp47: "bn-IN", ogLocale: "bn_IN" },
};
