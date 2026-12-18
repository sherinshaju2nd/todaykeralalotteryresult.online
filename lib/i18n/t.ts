/**
 * Page text helpers. The site is English only: `t("Ticket sold in {place}", { place })` returns
 * the English text with its {placeholders} filled.
 */
export type Vars = Record<string, string | number | undefined>;

const fill = (text: string, vars?: Vars): string =>
  vars
    ? text.replace(/\{(\w+)\}/g, (placeholder, key: string) => {
        const value = vars[key];
        return value === undefined ? placeholder : String(value);
      })
    : text;

/** The text with its {placeholders} filled. */
export const t = (text: string, vars?: Vars): string => fill(text, vars);

/** "3 numbers" / "1 number": picks the singular or plural text, then fills it. */
export const tCount = (count: number, one: string, many: string): string => t(count === 1 ? one : many, { count });

/** Marks page text that is filled in later by another component (for example InfoPage). Returns it unchanged. */
export const m = (text: string): string => text;
