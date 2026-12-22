/**
 * Read-only access to published draw results (Supabase REST, publishable key).
 * Server only. Every query is cached by Next.js and refreshed on a timer, so these sites
 * never write to the database and add very little load to it.
 */
import { getCacheFloor } from "./cacheScope";
import { getLotteryByCode } from "./lotteries";
import {
  BUMPER_START_MINUTES,
  LIVE_WINDOW_START_MINUTES,
  addDays,
  getISTDate,
  getISTMinutes,
  isLiveWindow,
  nextMonthStart,
  parseDrawTime,
} from "./time";

export interface FirstPrize {
  ticket?: string;
  location?: string;
  agent?: string;
  agency_no?: string;
}

export type PrizeTierKey = "consolation" | "2nd" | "3rd" | "4th" | "5th" | "6th" | "7th" | "8th" | "9th";

export type PrizeData = Partial<Record<PrizeTierKey, string[]>> & { amounts?: Record<string, string> };

export interface Draw {
  id?: number;
  draw_date: string;
  draw_name: string;
  draw_code: string;
  lottery_code: string;
  first: FirstPrize;
  prizes: PrizeData;
}

interface DrawRow {
  id?: number;
  draw_date: string;
  draw_name: string;
  draw_code: string;
  lottery_code: string;
  first_prize?: unknown;
  prizes?: unknown;
}

const SUMMARY_COLUMNS = "id,draw_date,draw_name,draw_code,lottery_code,first_prize";
const FULL_COLUMNS = `${SUMMARY_COLUMNS},prizes`;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

const parseJson = <T extends object>(value: unknown): T => {
  try {
    return (typeof value === "string" ? JSON.parse(value) : (value ?? {})) as T;
  } catch (err: unknown) {
    console.error("[draws] could not parse JSON column:", err instanceof Error ? err.message : String(err));
    return {} as T;
  }
};

const mapRow = (row: DrawRow): Draw => ({
  id: row.id,
  draw_date: row.draw_date,
  draw_name: row.draw_name,
  draw_code: row.draw_code,
  lottery_code: (row.lottery_code ?? "").toUpperCase(),
  first: parseJson<FirstPrize>(row.first_prize),
  prizes: parseJson<PrizeData>(row.prizes),
});

/** Runs one PostgREST query. Returns [] (and logs) on any failure so a page still renders. */
export const query = async <T>(
  label: string,
  params: Record<string, string> | URLSearchParams,
  revalidate: number,
  table = "draw_results",
): Promise<T[]> => {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error(`[draws] ${label}: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set`);
    return [];
  }
  try {
    const search = new URLSearchParams(params).toString();
    // The page's minimum cache time (lib/cacheScope.ts). Floored reads get their own cache entry
    // (the header is part of Next's fetch cache key), so they never hold back a live page's copy.
    const floor = getCacheFloor();
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${search}`, {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        ...(floor > 0 ? { "x-cache-floor": String(floor) } : {}),
      },
      next: { revalidate: Math.max(revalidate, floor) },
    });
    if (!response.ok) {
      console.error(`[draws] ${label}: HTTP ${response.status}`);
      return [];
    }
    const data: unknown = await response.json();
    return Array.isArray(data) ? (data as T[]) : [];
  } catch (err: unknown) {
    console.error(`[draws] ${label}:`, err instanceof Error ? err.message : String(err));
    return [];
  }
};

const LIVE_TTL = 20;
const HOURLY = 3600;
const DAILY = 86400;

const secondsUntil = (targetMinutes: number): number => (targetMinutes - getISTMinutes()) * 60;

/**
 * How long today's data may be cached. Pages set a long `revalidate`, so the shortest fetch below
 * decides how often a page is rebuilt (ISR writes):
 * - 20 s while a draw is being announced, so open pages (LiveRefresh) see each new number;
 * - otherwise up to 1 h, but never past the start of the draw window or midnight IST, so the
 *   page is fresh the moment the draw starts and when the day changes.
 */
const liveTtl = (): number => {
  if (isLiveWindow()) return LIVE_TTL;
  const untilWindow = secondsUntil(LIVE_WINDOW_START_MINUTES);
  const untilNextChange = untilWindow > 0 ? untilWindow : secondsUntil(24 * 60);
  return Math.max(LIVE_TTL, Math.min(HOURLY, untilNextChange));
};

/** Cache time for one date's data: live for today (and future dates), 1 h for yesterday, 1 day before that. */
const dateTtl = (date: string): number => {
  const today = getISTDate();
  if (date >= today) return liveTtl();
  return date === addDays(today, -1) ? HOURLY : DAILY;
};

/** The latest `limit` draws with full prize lists, newest first. */
export const getLatestDraws = async (limit = 8): Promise<Draw[]> =>
  (
    await query<DrawRow>(
      "latest draws",
      { select: FULL_COLUMNS, order: "draw_date.desc,lottery_code.asc", limit: String(limit) },
      liveTtl(),
    )
  ).map(mapRow);

/** One lottery's draw on a date, or null. */
export const getDraw = async (lotteryCode: string, date: string): Promise<Draw | null> => {
  const rows = await query<DrawRow>(
    "single draw",
    { select: FULL_COLUMNS, lottery_code: `eq.${lotteryCode.toUpperCase()}`, draw_date: `eq.${date}`, limit: "1" },
    dateTtl(date),
  );
  return rows[0] ? mapRow(rows[0]) : null;
};

/** One lottery's most recent draw with full prize lists, or null. */
export const getLatestDrawForLottery = async (lotteryCode: string): Promise<Draw | null> => {
  const rows = await query<DrawRow>(
    "lottery latest",
    { select: FULL_COLUMNS, lottery_code: `eq.${lotteryCode.toUpperCase()}`, order: "draw_date.desc", limit: "1" },
    liveTtl(),
  );
  return rows[0] ? mapRow(rows[0]) : null;
};

/** One lottery's past draws (no prize lists), newest first. */
export const getLotteryHistory = async (lotteryCode: string, limit = 30): Promise<Draw[]> =>
  (
    await query<DrawRow>(
      "lottery history",
      { select: SUMMARY_COLUMNS, lottery_code: `eq.${lotteryCode.toUpperCase()}`, order: "draw_date.desc", limit: String(limit) },
      HOURLY,
    )
  ).map(mapRow);

/** Recent draws of every lottery (no prize lists), newest first. */
export const getRecentSummaries = async (limit = 14): Promise<Draw[]> =>
  (
    await query<DrawRow>(
      "recent summaries",
      { select: SUMMARY_COLUMNS, order: "draw_date.desc,lottery_code.asc", limit: String(limit) },
      liveTtl(),
    )
  ).map(mapRow);

/** Every draw of one calendar month ("YYYY-MM"), no prize lists, newest first. */
export const getMonthSummaries = async (month: string): Promise<Draw[]> => {
  // Two filters on one column need repeated keys, so this one builds URLSearchParams itself.
  const search = new URLSearchParams({ select: SUMMARY_COLUMNS, order: "draw_date.desc,lottery_code.asc" });
  search.append("draw_date", `gte.${month}-01`);
  search.append("draw_date", `lt.${nextMonthStart(month)}`);
  // A finished month no longer changes.
  const ttl = month < getISTDate().slice(0, 7) ? DAILY : HOURLY;
  return (await query<DrawRow>("month", search, ttl)).map(mapRow);
};

/** (lottery, date) of every published draw, for the sitemap. */
export const getAllDrawKeys = async (): Promise<Pick<Draw, "draw_date" | "lottery_code">[]> =>
  (
    await query<Pick<DrawRow, "draw_date" | "lottery_code">>(
      "sitemap keys",
      { select: "draw_date,lottery_code", order: "draw_date.desc", limit: "5000" },
      DAILY, // the midnight and after-draw jobs refresh the sitemap too
    )
  ).map(({ draw_date, lottery_code }) => ({ draw_date, lottery_code: (lottery_code ?? "").toUpperCase() }));

/** Display name of a draw's lottery ("Karunya Plus"), falling back to the stored draw name. */
export const getDrawTitle = (draw: Pick<Draw, "lottery_code" | "draw_name">): string =>
  getLotteryByCode(draw.lottery_code)?.name ?? draw.draw_name;

export const hasFirstPrize = (draw: Draw | null | undefined): boolean => {
  const ticket = draw?.first?.ticket?.trim() ?? "";
  return ticket.length > 3 && !/^(pending|n\/a|nan)$/i.test(ticket);
};

/** Status the admin sets on a draw: "live" while numbers are being published, then "completed". */
export type DrawStatus = "live" | "completed";

interface DrawStatusRow {
  lottery_code: string;
  status: string;
}

/** Admin status of one lottery's draw on a date, or null when none is set. */
export const getDrawStatus = async (date: string, lotteryCode: string): Promise<DrawStatus | null> => {
  const rows = await query<DrawStatusRow>(
    "draw status",
    { select: "lottery_code,status", draw_date: `eq.${date}` },
    dateTtl(date),
    "draw_status",
  );
  const status = rows.find(({ lottery_code }) => lottery_code?.toUpperCase() === lotteryCode.toUpperCase())?.status;
  return status === "live" || status === "completed" ? status : null;
};

export interface PostponedDraw {
  draw_date: string;
  lottery_code: string;
  /** "postponed" | "cancelled" | "no_draw" | "holiday" */
  status: string;
  reason: string;
  rescheduled_date?: string | null;
}

/** A postponed / cancelled / holiday entry for one lottery on a date ("ALL" covers every lottery). */
export const getPostponedDraw = async (date: string, lotteryCode: string): Promise<PostponedDraw | null> => {
  const rows = await query<PostponedDraw>(
    "postponed draws",
    { select: "draw_date,lottery_code,status,reason,rescheduled_date", draw_date: `eq.${date}` },
    dateTtl(date),
    "postponed_draws",
  );
  const code = lotteryCode.toUpperCase();
  return rows.find(({ lottery_code }) => [code, "ALL"].includes(lottery_code?.toUpperCase())) ?? null;
};

export interface ScheduledBumper {
  code: string;
  name: string;
  /** Announced draw date, YYYY-MM-DD. */
  date: string;
  /** Draw start, minutes since midnight IST. */
  startMinutes: number;
}

/**
 * Bumper draw dates announced by the department, as entered in the main site's admin
 * (`lotteries.draw_date`). Each bumper keeps its latest announced date, past or upcoming.
 */
export const getScheduledBumpers = async (): Promise<ScheduledBumper[]> => {
  const rows = await query<{ code: string; name: string; draw_date: string; draw_time?: string | null }>(
    "bumper schedule",
    { select: "code,name,draw_date,draw_time", is_bumper: "eq.true", draw_date: "not.is.null", order: "draw_date.asc" },
    HOURLY,
    "lotteries",
  );
  return rows
    .filter(({ code, draw_date }) => Boolean(code && draw_date))
    .map(({ code, name, draw_date, draw_time }) => ({
      code: code.toUpperCase(),
      name: getLotteryByCode(code)?.name ?? name,
      date: draw_date,
      startMinutes: parseDrawTime(draw_time, BUMPER_START_MINUTES),
    }));
};

/** The bumper scheduled for a date, if any. On such a day it is drawn instead of the weekly lottery. */
export const getBumperForDate = async (date: string): Promise<ScheduledBumper | null> =>
  (await getScheduledBumpers()).find((bumper) => bumper.date === date) ?? null;

/** Every draw of one date with full prize lists (normally one; a bumper replaces the weekly draw). */
export const getDrawsForDate = async (date: string): Promise<Draw[]> =>
  (
    await query<DrawRow>(
      "draws for date",
      { select: FULL_COLUMNS, draw_date: `eq.${date}`, order: "lottery_code.asc" },
      dateTtl(date),
    )
  ).map(mapRow);

/** Every bumper draw on record (no prize lists), newest first. */
export const getBumperSummaries = async (): Promise<Draw[]> =>
  (
    await query<DrawRow>(
      "bumper draws",
      { select: SUMMARY_COLUMNS, lottery_code: "in.(XN,SB,VB,MB,TH,PB)", order: "draw_date.desc" },
      HOURLY,
    )
  ).map(mapRow);
