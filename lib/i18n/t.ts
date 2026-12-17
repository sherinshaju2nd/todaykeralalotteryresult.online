/**
 * Translation by English source text. `t("Check ticket")` returns the text in the page language,
 * or the English itself when there is no translation yet, so a missing entry never breaks a page.
 * Lookup order: this site's own wording (sites/i18n), the shared dictionary, lottery names.
 *
 * `t("Ticket sold in {place}", { place })` fills placeholders. A value that is itself a known
 * phrase (a lottery name, "Thursday", "₹1 Crore") is translated too.
 */
import bn from "./dictionaries/bn.json";
import hi from "./dictionaries/hi.json";
import kn from "./dictionaries/kn.json";
import ml from "./dictionaries/ml.json";
import ta from "./dictionaries/ta.json";
import te from "./dictionaries/te.json";
import { DEFAULT_LOCALE, type Locale } from "./config";
import { getLocale } from "./locale";
import { LOTTERY_NAMES } from "./lotteryNames";
import siteBn from "@/sites/i18n/bn.json";
import siteHi from "@/sites/i18n/hi.json";
import siteKn from "@/sites/i18n/kn.json";
import siteMl from "@/sites/i18n/ml.json";
import siteTa from "@/sites/i18n/ta.json";
import siteTe from "@/sites/i18n/te.json";

type Dictionary = Record<string, string>;
type Translated = Exclude<Locale, "en">;

const SHARED: Record<Translated, Dictionary> = { ml, ta, hi, te, kn, bn };
const SITE: Record<Translated, Dictionary> = { ml: siteMl, ta: siteTa, hi: siteHi, te: siteTe, kn: siteKn, bn: siteBn };

/** The text in `locale`, or the English text when it has no translation. */
export const translate = (locale: Locale, text: string): string =>
  locale === DEFAULT_LOCALE ? text : SITE[locale][text] || SHARED[locale][text] || LOTTERY_NAMES[text]?.[locale] || text;

export type Vars = Record<string, string | number | undefined>;

export const tIn = (locale: Locale, text: string, vars?: Vars): string => {
  const template = translate(locale, text);
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (placeholder, key: string) => {
    const value = vars[key];
    return value === undefined ? placeholder : translate(locale, String(value));
  });
};

/** Translate into the language of the page being rendered. */
export const t = (text: string, vars?: Vars): string => tIn(getLocale(), text, vars);

/** "3 numbers" / "1 number": picks the singular or plural source text, then translates it. */
export const tCount = (count: number, one: string, many: string): string => t(count === 1 ? one : many, { count });

/**
 * Marks English source text that is translated later by another component (for example the
 * paragraphs handed to InfoPage). It returns the text unchanged; its only job is to let
 * scripts/extract-strings.mjs find the text so it reaches the translators.
 */
export const m = (text: string): string => text;
