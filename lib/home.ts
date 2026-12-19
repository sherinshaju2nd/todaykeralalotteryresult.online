/** Everything the homepage needs, loaded once and handed to the homepage layout. */
import {
  getDrawStatus,
  getLatestDrawForLottery,
  getLatestDraws,
  getPostponedDraw,
  getRecentSummaries,
  hasFirstPrize,
  type Draw,
  type DrawStatus,
  type PostponedDraw,
} from "./draws";
import type { Lottery } from "./lotteries";
import { getPrizeTiers } from "./prizes";
import { getDayDraw, getExpectedDrawCode, getNextBumper, type DatedDraw } from "./schedule";
import { addDays, getDrawPhase, getISTDate, isValidDate, type DrawPhase } from "./time";

export interface HomeData {
  today: string;
  /** The lottery drawn today: the announced bumper on a bumper day, otherwise the weekday's lottery. */
  todayLottery: Lottery;
  isBumperDay: boolean;
  /** Today's draw start, minutes since midnight IST (3 PM weekly, 2 PM bumper). */
  startMinutes: number;
  /** Today's draw once at least one number has been published. */
  todayDraw: Draw | null;
  /**
   * The draw shown at the top: today's once it has numbers. Before today's draw starts it is the
   * most recent result; once the draw has started it stays empty until today's first number arrives.
   */
  featured: Draw | null;
  /** True from the draw's start time until today's first number is published. */
  awaiting: boolean;
  /** The most recent earlier result, shown lower on the page while today's draw is awaited. */
  previous: Draw | null;
  recent: Draw[];
  phase: DrawPhase;
  /** Status set by the admin for today's draw ("live" / "completed"), if any. */
  status: DrawStatus | null;
  /** Set when today's draw is postponed, cancelled or falls on a holiday. */
  postponed: PostponedDraw | null;
  /** The next announced bumper, only once its draw is within HOME_BUMPER_NOTICE_DAYS. */
  nextBumper: DatedDraw | null;
  /** True when today's result is finished, so the page can stop refreshing. */
  complete: boolean;
  /** Draw number of today's draw: the published one, otherwise the expected one ("KR-780"), or "". */
  todayCode: string;
  /** The latest draw of today's lottery with full prize lists (today's or last week's), for prize amounts. */
  lastOfTodayLottery: Draw | null;
}

/** The homepage shows the next bumper only this many days before its draw (it is always on the lottery list). */
export const HOME_BUMPER_NOTICE_DAYS = 2;

/** A result with the lowest tiers filled in is treated as finished when the admin set no status. */
export const looksComplete = (draw: Draw | null): boolean => (draw ? getPrizeTiers(draw).length >= 8 : false);

/**
 * Development only: PREVIEW_DATE=2026-10-02 renders the homepage as if that day were today,
 * to check holiday, postponed, bumper and finished-draw states. Ignored in production.
 */
const previewDate = (): string | null => {
  const value = process.env.PREVIEW_DATE ?? "";
  return process.env.NODE_ENV !== "production" && isValidDate(value) ? value : null;
};

export const getHomeData = async (): Promise<HomeData> => {
  const today = previewDate() ?? getISTDate();
  const { lottery: todayLottery, isBumper: isBumperDay, startMinutes } = await getDayDraw(today);
  const [latest, recent, status, postponed, nextBumper, expectedToday, lastOfTodayLottery] = await Promise.all([
    getLatestDraws(4),
    getRecentSummaries(15),
    getDrawStatus(today, todayLottery.code),
    getPostponedDraw(today, todayLottery.code),
    getNextBumper(today),
    getExpectedDrawCode(todayLottery),
    getLatestDrawForLottery(todayLottery.code),
  ]);
  const visible = previewDate() ? latest.filter(({ draw_date }) => draw_date <= today) : latest;
  const todayDraws = visible.filter((draw) => draw.draw_date === today && hasFirstPrize(draw));
  const todayDraw = todayDraws.find(({ lottery_code }) => lottery_code === todayLottery.code) ?? todayDraws[0] ?? null;
  const phase = getDrawPhase(new Date(), startMinutes);
  const latestResult = visible.find(hasFirstPrize) ?? visible[0] ?? null;
  // After the start time the page is about today's draw: yesterday's result moves down.
  const awaiting = !todayDraw && !postponed && phase !== "before" && !previewDate();
  const featured = todayDraw ?? (awaiting ? null : latestResult);
  return {
    today,
    todayLottery,
    isBumperDay,
    startMinutes,
    todayDraw,
    featured,
    awaiting,
    previous: awaiting ? latestResult : null,
    recent: recent.filter(
      (draw) =>
        draw.draw_date <= today &&
        (draw.draw_date !== featured?.draw_date || draw.lottery_code !== featured?.lottery_code),
    ),
    phase,
    status,
    postponed: todayDraw ? null : postponed,
    nextBumper: nextBumper && nextBumper.date <= addDays(today, HOME_BUMPER_NOTICE_DAYS) ? nextBumper : null,
    complete: status === "completed" || (status !== "live" && looksComplete(todayDraw)) || Boolean(postponed && !todayDraw),
    // A row for today without its first prize yet already carries the real draw number.
    todayCode:
      todayDraw?.draw_code ??
      visible.find((draw) => draw.draw_date === today && draw.lottery_code === todayLottery.code)?.draw_code ??
      expectedToday,
    lastOfTodayLottery: lastOfTodayLottery && lastOfTodayLottery.draw_date <= today ? lastOfTodayLottery : null,
  };
};
