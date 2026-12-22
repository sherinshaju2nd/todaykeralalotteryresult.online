/** Which lottery is drawn on a given date, and which draws are coming up. */
import { getLotteryHistory, getScheduledBumpers, liveTtl, query, type ScheduledBumper } from "./draws";
import { getLotteryByCode, getWeeklyLotteryForDate, type Lottery } from "./lotteries";
import { DRAW_START_MINUTES, addDays } from "./time";

export interface DayDraw {
  lottery: Lottery;
  isBumper: boolean;
  /** Draw start, minutes since midnight IST (3 PM weekly, 2 PM bumper). */
  startMinutes: number;
}

export type DatedDraw = DayDraw & { date: string };

const resolveDayDraw = (date: string, bumpers: ScheduledBumper[]): DayDraw => {
  const bumper = bumpers.find((entry) => entry.date === date);
  const bumperLottery = bumper ? getLotteryByCode(bumper.code) : undefined;
  return bumper && bumperLottery
    ? { lottery: bumperLottery, isBumper: true, startMinutes: bumper.startMinutes }
    : { lottery: getWeeklyLotteryForDate(date), isBumper: false, startMinutes: DRAW_START_MINUTES };
};

/** The lottery drawn on a date: the bumper announced for it, otherwise the weekday's lottery. */
export const getDayDraw = async (date: string): Promise<DayDraw> => resolveDayDraw(date, await getScheduledBumpers());

/** Same as getDayDraw for several dates with a single schedule lookup. */
export const getDayDraws = async (dates: string[]): Promise<DatedDraw[]> => {
  const bumpers = await getScheduledBumpers();
  return dates.map((date) => ({ date, ...resolveDayDraw(date, bumpers) }));
};

/** Announced bumper draws after `today`, soonest first. */
export const getUpcomingBumpers = async (today: string): Promise<DatedDraw[]> =>
  (await getScheduledBumpers()).flatMap(({ code, date, startMinutes }) => {
    const lottery = getLotteryByCode(code);
    return lottery && date > today ? [{ lottery, date, isBumper: true, startMinutes }] : [];
  });

export const getNextBumper = async (today: string): Promise<DatedDraw | null> => (await getUpcomingBumpers(today))[0] ?? null;

/**
 * Days ahead of today that already get a "before the draw" page with a countdown (1 = tomorrow),
 * the same as the main site, so the URL is known to search engines before draw-day searches start.
 */
export const PRE_DRAW_DAYS = 1;

/**
 * The draw of `lotteryCode` on `date`, if one is scheduled and not in the past: the draw of today
 * or of the next PRE_DRAW_DAYS days (weekly or bumper), or a bumper whose date has been announced.
 * These are the only dates that get a page before any result exists.
 */
export const getScheduledDraw = async (lotteryCode: string, date: string, today: string): Promise<DatedDraw | null> => {
  if (date < today) return null;
  const code = lotteryCode.toUpperCase();
  if (date <= addDays(today, PRE_DRAW_DAYS)) {
    const day = await getDayDraw(date);
    if (day.lottery.code === code) return { date, ...day };
  }
  return (await getUpcomingBumpers(today)).find((draw) => draw.date === date && draw.lottery.code === code) ?? null;
};

/** The draws of today and the next PRE_DRAW_DAYS days, in date order. */
export const getPreDraws = async (today: string): Promise<DatedDraw[]> =>
  getDayDraws(Array.from({ length: PRE_DRAW_DAYS + 1 }, (_, offset) => addDays(today, offset)));

/** Every draw that has a page before its result: today's and tomorrow's draw and each announced bumper. */
export const getUpcomingDraws = async (today: string): Promise<DatedDraw[]> => {
  const [days, bumpers] = await Promise.all([getPreDraws(today), getUpcomingBumpers(today)]);
  const key = ({ lottery, date }: DatedDraw): string => `${lottery.code}|${date}`;
  const seen = new Set(days.map(key));
  return [...days, ...bumpers.filter((bumper) => !seen.has(key(bumper)))];
};

/** "KN-553" → "KN-554". Returns "" when the code has no trailing number. */
export const nextDrawCode = (code: string | undefined): string => {
  const match = (code ?? "").match(/^(.*?)(\d+)$/);
  return match ? `${match[1]}${Number(match[2]) + 1}` : "";
};

/**
 * The draw number the next draw is expected to carry. Weekly lotteries count their own draws
 * (KN-553 → KN-554); all bumpers share one BR series, so the latest BR number of any bumper counts.
 */
export const getExpectedDrawCode = async (lottery: Lottery): Promise<string> => {
  if (!lottery.isBumper) return nextDrawCode((await getLotteryHistory(lottery.code, 40))[0]?.draw_code);
  const [latest] = await query<{ draw_code: string }>(
    "latest bumper code",
    { select: "draw_code", draw_code: "like.BR-*", order: "draw_date.desc", limit: "1" },
    liveTtl(), // changes only when today's draw is published
  );
  return nextDrawCode(latest?.draw_code);
};
