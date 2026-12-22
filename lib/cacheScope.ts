import { cache } from "react";
import { getISTDate, getISTMinutes } from "./time";

/** Results from before today never change: effectively cached for good (1 year). */
export const ARCHIVE_TTL = 31_536_000;

/**
 * Minimum cache time (seconds) for every Supabase read made while rendering one page.
 *
 * A page is rebuilt as often as its shortest-lived read, and shared components (week strip, next
 * bumper, status badge…) read today's data, which refreshes every 20 s in the live window. Only
 * today's result changes, and only inside 13:55–16:40 IST, so:
 * - pages that show today's result live (home, today's draw, lottery overview, check-ticket,
 *   bumper) set no floor: 20 s in the window, unchanged outside it (see liveTtl in draws.ts);
 * - every other page sets a floor so it is rebuilt at most that often.
 */
export const CACHE_FLOOR = {
  /** Today's live result: no floor. */
  live: 0,
  /** Lists that show today's 1st prize but don't auto-refresh: 2 min in the window. */
  listing: 120,
  /** Info, schedule and "yesterday" pages: only the day changes them, so until midnight IST. */
  get content(): number {
    return Math.max(60, (24 * 60 - getISTMinutes()) * 60);
  },
  /** Yesterday's and older results: they never change. */
  archive: ARCHIVE_TTL,
};

/** Per-request store: React `cache` gives one object per server render (empty outside one). */
const getScope = cache((): { floor: number } => ({ floor: 0 }));

/** Call first thing in a page's generateMetadata and page component (both read data). */
export const setCacheFloor = (seconds: number): void => {
  const scope = getScope();
  scope.floor = Math.max(scope.floor, seconds);
};

export const getCacheFloor = (): number => getScope().floor;

/** A draw page: only today's (and future) draws can change; earlier ones never do. */
export const dateCacheFloor = (date: string): number =>
  date < getISTDate() ? CACHE_FLOOR.archive : CACHE_FLOOR.live;

/** A month chart: finished months never change; the current month lists today's draw. */
export const monthCacheFloor = (month: string): number =>
  month < getISTDate().slice(0, 7) ? CACHE_FLOOR.archive : CACHE_FLOOR.listing;
