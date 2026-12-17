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

/** Regular draws start at 3:00 PM IST and results finish publishing by about 4:30 PM. */
export const DRAW_START_MINUTES = 15 * 60;
export const DRAW_END_MINUTES = 17 * 60;
export const DRAW_TIME_LABEL = "3:00 PM";

export type DrawPhase = "before" | "live" | "after";

export const getDrawPhase = (now: Date = new Date()): DrawPhase => {
  const minutes = getISTMinutes(now);
  if (minutes < DRAW_START_MINUTES) return "before";
  return minutes < DRAW_END_MINUTES ? "live" : "after";
};

/** First month with published results in the database. */
export const FIRST_MONTH = "2025-11";
