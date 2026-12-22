/** Date helpers. Draws happen on India time, so "today" is always the IST calendar day. */

const IST = "Asia/Kolkata";

/** Today's date in IST as YYYY-MM-DD. */
export const getISTDate = (now: Date = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: IST, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Minutes since midnight in IST. */
export const getISTMinutes = (now: Date = new Date()): number => {
  const [hours = "0", minutes = "0"] = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  })
    .format(now)
    .split(":");
  return Number(hours) * 60 + Number(minutes);
};

export const isValidDate = (value: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime());

export const isValidMonth = (value: string): boolean => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);

const toUTC = (date: string): Date => new Date(`${date}T00:00:00Z`);

/** "2026-12-16" → "16 December 2026". */
export const formatDate = (date: string): string =>
  isValidDate(date)
    ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" }).format(toUTC(date))
    : date;

/** "2026-12-16" → "16 Dec". */
export const formatShortDate = (date: string): string =>
  isValidDate(date)
    ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" }).format(toUTC(date))
    : date;

/** "2026-12-16" → "Wednesday". */
export const formatWeekday = (date: string): string =>
  isValidDate(date) ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "long" }).format(toUTC(date)) : "";

/** "2026-12" → "December 2026". */
export const formatMonth = (month: string): string =>
  isValidMonth(month)
    ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }).format(toUTC(`${month}-01`))
    : month;

export const addDays = (date: string, days: number): string => {
  const next = toUTC(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

/** Every month from `from` to `to` (both "YYYY-MM"), newest first. */
export const listMonths = (from: string, to: string): string[] => {
  const months: string[] = [];
  let [year, month] = to.split("-").map(Number);
  const [fromYear, fromMonth] = from.split("-").map(Number);
  while (year > fromYear || (year === fromYear && month >= fromMonth)) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    month -= 1;
    if (month === 0) {
      month = 12;
      year -= 1;
    }
  }
  return months;
};

/** First day of the month after "YYYY-MM". */
export const nextMonthStart = (month: string): string => {
  const [year, mon] = month.split("-").map(Number);
  return mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, "0")}-01`;
};

/** Weekly draws start at 3:00 PM IST, bumper draws at 2:00 PM. Results finish by about 4:30 PM. */
export const DRAW_START_MINUTES = 15 * 60;
export const BUMPER_START_MINUTES = 14 * 60;
export const DRAW_END_MINUTES = 17 * 60;
export const DRAW_TIME_LABEL = "3:00 PM";

/** Results only change between these times, so pages refresh quickly only inside this window. */
export const LIVE_WINDOW_START_MINUTES = 13 * 60 + 55;
// Same window as the main site (16:40 IST): results are complete well before, so pages stop the
// 20 s refresh then. DRAW_END_MINUTES (17:00) still drives the on-page "live" phase.
export const LIVE_WINDOW_END_MINUTES = 16 * 60 + 40;

export const isLiveWindow = (now: Date = new Date()): boolean => {
  const minutes = getISTMinutes(now);
  return minutes >= LIVE_WINDOW_START_MINUTES && minutes < LIVE_WINDOW_END_MINUTES;
};

/** "2:00 PM" → 840 (minutes since midnight). Anything unreadable gives `fallback`. */
export const parseDrawTime = (value: string | null | undefined, fallback: number): number => {
  const match = (value ?? "").trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return fallback;
  const hours = (Number(match[1]) % 12) + (match[3].toUpperCase() === "PM" ? 12 : 0);
  return hours * 60 + Number(match[2]);
};

/** 840 → "2:00 PM". */
export const formatDrawTime = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
};

export type DrawPhase = "before" | "live" | "after";

export const getDrawPhase = (now: Date = new Date(), startMinutes: number = DRAW_START_MINUTES): DrawPhase => {
  const minutes = getISTMinutes(now);
  if (minutes < startMinutes) return "before";
  return minutes < DRAW_END_MINUTES ? "live" : "after";
};

/** First month with published results in the database. */
export const FIRST_MONTH = "2025-11";

const two = (value: number): string => String(value).padStart(2, "0");

/** "2027-02-01T14:00:00+05:30": a draw's start as an ISO timestamp in India time. */
export const drawStartIso = (date: string, startMinutes: number): string =>
  `${date}T${two(Math.floor(startMinutes / 60))}:${two(startMinutes % 60)}:00+05:30`;

/** Epoch milliseconds of a draw's start. */
export const drawStartTimestamp = (date: string, startMinutes: number): number => Date.parse(drawStartIso(date, startMinutes));

/** "2026-12-16" → "16.12.2026", the way dates are typed in searches. */
export const formatNumericDate = (date: string): string =>
  isValidDate(date) ? date.split("-").reverse().join(".") : date;

/**
 * Weekly result pages older than this stay reachable but are marked noindex and leave the sitemap,
 * so search engines spend their attention on recent draws. Bumper results are indexed for good:
 * they are searched long after the draw. (Same rule and number as the main site.)
 */
export const INDEX_WINDOW_DAYS = 180;

export const isBeyondIndexWindow = (date: string, today: string): boolean =>
  (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / 86_400_000 > INDEX_WINDOW_DAYS;
