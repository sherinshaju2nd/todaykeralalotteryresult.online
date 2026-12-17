/** Dates written in the page language. (lib/time.ts keeps the English versions for feeds and logs.) */
import { LOCALE_META } from "./config";
import { getLocale } from "./locale";
import { isValidDate, isValidMonth } from "@/lib/time";

const toUTC = (date: string): Date => new Date(`${date}T00:00:00Z`);

const format = (date: string, options: Intl.DateTimeFormatOptions): string =>
  new Intl.DateTimeFormat(LOCALE_META[getLocale()].intl, { timeZone: "UTC", ...options }).format(toUTC(date));

/** "2026-12-16" → "16 December 2026" / "2026, ഡിസംബർ 16". */
export const formatDate = (date: string): string =>
  isValidDate(date) ? format(date, { day: "numeric", month: "long", year: "numeric" }) : date;

/** "2026-12-16" → "16 Dec". */
export const formatShortDate = (date: string): string =>
  isValidDate(date) ? format(date, { day: "numeric", month: "short" }) : date;

/** "2026-12-16" → "Wednesday" / "ബുധനാഴ്‌ച". For display only: use weekdayName() to compare days. */
export const formatWeekday = (date: string): string => (isValidDate(date) ? format(date, { weekday: "long" }) : "");

/** Short weekday for tight spaces ("Wed"). */
export const formatShortWeekday = (date: string): string => (isValidDate(date) ? format(date, { weekday: "short" }) : "");

/** "2026-12" → "December 2026". */
export const formatMonth = (month: string): string =>
  isValidMonth(month) ? format(`${month}-01`, { month: "long", year: "numeric" }) : month;
