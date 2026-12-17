/**
 * The language of the page being rendered. Server components cannot receive it through context,
 * so each layout, page and generateMetadata stores it once with setRequestLocale() and every
 * component below reads it with getLocale(). React's cache() keeps the value per request.
 * Outside a page render (route handlers such as the sitemap and feed) it is always English.
 */
import { cache } from "react";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./config";

const store = cache((): { locale: Locale } => ({ locale: DEFAULT_LOCALE }));

export const setRequestLocale = (value: string | undefined): Locale => {
  const locale = isLocale(value) ? value : DEFAULT_LOCALE;
  store().locale = locale;
  return locale;
};

export const getLocale = (): Locale => store().locale;

/** For pages: reads the [lang] route param and makes it the language of this render. */
export const initLocale = async (params: Promise<{ lang: string }>): Promise<Locale> => setRequestLocale((await params).lang);
