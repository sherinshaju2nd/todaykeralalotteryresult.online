import { cache } from "react";
import { addDays, getISTDate } from "./time";

/**
 * Minimum cache time (seconds) for every Supabase read made while rendering one page.
 *
 * A page is rebuilt as often as its shortest-lived read, and shared components (week strip, next
 * bumper, status badge…) read today's data with the 20 s live TTL. Without a floor, an old result
 * page or a blog post would be rebuilt every 20 s during the draw window and hourly all day —
 * each rebuild is an ISR write + origin transfer + CPU. Only today's result changes, so:
 * - pages that show today's result live (home, today's/yesterday's draw, lottery overview,
 *   check-ticket, bumper) set no floor and keep the 20 s refresh;
 * - every other page sets a floor so it is rebuilt at most that often.
 */
export const CACHE_FLOOR = {
  /** Today's live result: no floor. */
  live: 0,
  /** Lists that show today's 1st prize but don't auto-refresh. */
  listing: 120,
  /** Info, blog and schedule pages. */
  content: 3600,
  /** Results older than yesterday: they never change. */
  archive: 86400,
} as const;

/** Per-request store: React `cache` gives one object per server render (empty outside one). */
const getScope = cache((): { floor: number } => ({ floor: 0 }));

/** Call first thing in a page's generateMetadata and page component (both read data). */
export const setCacheFloor = (seconds: number): void => {
  const scope = getScope();
  scope.floor = Math.max(scope.floor, seconds);
};

export const getCacheFloor = (): number => getScope().floor;

/** A draw page: older than yesterday never changes; today/yesterday/future stay live. */
export const dateCacheFloor = (date: string): number =>
  date < addDays(getISTDate(), -1) ? CACHE_FLOOR.archive : CACHE_FLOOR.live;

/** A month chart: finished months never change; the current month lists today's draw. */
export const monthCacheFloor = (month: string): number =>
  month < getISTDate().slice(0, 7) ? CACHE_FLOOR.archive : CACHE_FLOOR.listing;
