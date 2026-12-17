/**
 * Read-only access to published draw results (Supabase REST, publishable key).
 * Server only. Every query is cached by Next.js and refreshed on a timer, so these sites
 * never write to the database and add very little load to it.
 */
import { getLotteryByCode } from "./lotteries";
import { nextMonthStart } from "./time";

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
const query = async <T>(
  label: string,
  params: Record<string, string> | URLSearchParams,
  revalidate: number,
): Promise<T[]> => {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error(`[draws] ${label}: NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set`);
    return [];
  }
  try {
    const search = new URLSearchParams(params).toString();
    const response = await fetch(`${SUPABASE_URL}/rest/v1/draw_results?${search}`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      next: { revalidate },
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

const LIVE = 60;
const HOURLY = 3600;

/** The latest `limit` draws with full prize lists, newest first. */
export const getLatestDraws = async (limit = 8): Promise<Draw[]> =>
  (
    await query<DrawRow>(
      "latest draws",
      { select: FULL_COLUMNS, order: "draw_date.desc,lottery_code.asc", limit: String(limit) },
      LIVE,
    )
  ).map(mapRow);

/** One lottery's draw on a date, or null. */
export const getDraw = async (lotteryCode: string, date: string): Promise<Draw | null> => {
  const rows = await query<DrawRow>(
    "single draw",
    { select: FULL_COLUMNS, lottery_code: `eq.${lotteryCode.toUpperCase()}`, draw_date: `eq.${date}`, limit: "1" },
    LIVE,
  );
  return rows[0] ? mapRow(rows[0]) : null;
};

/** One lottery's most recent draw with full prize lists, or null. */
export const getLatestDrawForLottery = async (lotteryCode: string): Promise<Draw | null> => {
  const rows = await query<DrawRow>(
    "lottery latest",
    { select: FULL_COLUMNS, lottery_code: `eq.${lotteryCode.toUpperCase()}`, order: "draw_date.desc", limit: "1" },
    LIVE,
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
      LIVE,
    )
  ).map(mapRow);

/** Every draw of one calendar month ("YYYY-MM"), no prize lists, newest first. */
export const getMonthSummaries = async (month: string): Promise<Draw[]> => {
  // Two filters on one column need repeated keys, so this one builds URLSearchParams itself.
  const search = new URLSearchParams({ select: SUMMARY_COLUMNS, order: "draw_date.desc,lottery_code.asc" });
  search.append("draw_date", `gte.${month}-01`);
  search.append("draw_date", `lt.${nextMonthStart(month)}`);
  return (await query<DrawRow>("month", search, HOURLY)).map(mapRow);
};

/** (lottery, date) of every published draw, for the sitemap. */
export const getAllDrawKeys = async (): Promise<Pick<Draw, "draw_date" | "lottery_code">[]> =>
  (
    await query<Pick<DrawRow, "draw_date" | "lottery_code">>(
      "sitemap keys",
      { select: "draw_date,lottery_code", order: "draw_date.desc", limit: "5000" },
      HOURLY,
    )
  ).map(({ draw_date, lottery_code }) => ({ draw_date, lottery_code: (lottery_code ?? "").toUpperCase() }));

/** Display name of a draw's lottery ("Karunya Plus"), falling back to the stored draw name. */
export const getDrawTitle = (draw: Pick<Draw, "lottery_code" | "draw_name">): string =>
  getLotteryByCode(draw.lottery_code)?.name ?? draw.draw_name;

export const hasFirstPrize = (draw: Draw | null | undefined): boolean => {
  const ticket = draw?.first?.ticket?.trim() ?? "";
  return ticket.length > 3 && !/^(pending|n\/a|nan)$/i.test(ticket);
};
