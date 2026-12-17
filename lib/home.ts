/** Everything the homepage needs, loaded once and handed to the homepage layout. */
import {
  getDrawStatus,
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
import { getDayDraw, getNextBumper, type DatedDraw } from "./schedule";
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
  /** The draw shown in full: today's if it exists, otherwise the most recent one. */
  featured: Draw | null;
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
  const [latest, recent, status, postponed, nextBumper] = await Promise.all([
    getLatestDraws(4),
    getRecentSummaries(15),
    getDrawStatus(today, todayLottery.code),
    getPostponedDraw(today, todayLottery.code),
    getNextBumper(today),
  ]);
  const visible = previewDate() ? latest.filter(({ draw_date }) => draw_date <= today) : latest;
  const todayDraws = visible.filter((draw) => draw.draw_date === today && hasFirstPrize(draw));
  const todayDraw = todayDraws.find(({ lottery_code }) => lottery_code === todayLottery.code) ?? todayDraws[0] ?? null;
  const featured = todayDraw ?? visible.find(hasFirstPrize) ?? visible[0] ?? null;
  return {
    today,
    todayLottery,
    isBumperDay,
    startMinutes,
    todayDraw,
    featured,
    recent: recent.filter(
      (draw) =>
        draw.draw_date <= today &&
        (draw.draw_date !== featured?.draw_date || draw.lottery_code !== featured?.lottery_code),
    ),
    phase: getDrawPhase(new Date(), startMinutes),
    status,
    postponed: todayDraw ? null : postponed,
    nextBumper: nextBumper && nextBumper.date <= addDays(today, HOME_BUMPER_NOTICE_DAYS) ? nextBumper : null,
    complete: status === "completed" || (status !== "live" && looksComplete(todayDraw)) || Boolean(postponed && !todayDraw),
  };
};
