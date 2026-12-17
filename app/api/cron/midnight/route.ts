import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/config";
import { localizePath } from "@/lib/i18n/paths";
import { pingFeedHub, submitToIndexNow, type PingResult } from "@/lib/indexNow";
import { getDayDraw, getUpcomingBumpers } from "@/lib/schedule";
import { absoluteUrl, lotteryPath } from "@/lib/site";
import { addDays, getISTDate } from "@/lib/time";

/**
 * Daily refresh, called by Vercel Cron (see vercel.json):
 * - shortly after midnight IST ("run=midnight"): the homepage title, description and structured
 *   data carry today's date and today's draw. Pages are cached, so without this the first visitor
 *   after midnight (often a search engine) would be handed yesterday's copy. This marks the
 *   day-dependent pages stale in every language, requests them so the new day is cached, then
 *   tells search engines.
 * - after the draw ("run=result"): the same, so the finished result is what gets crawled.
 *
 * Protected by CRON_SECRET (Vercel sends it as a Bearer token). Without the secret set, the
 * route refuses every request.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const WARM_TIMEOUT_MS = 20_000;

const isAuthorized = (req: NextRequest): boolean => {
  const secret = process.env.CRON_SECRET ?? "";
  if (!secret) return false;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
};

const warm = async (url: string): Promise<{ url: string; status: number | string }> => {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      headers: { "User-Agent": "site-daily-refresh/1.0" },
      signal: AbortSignal.timeout(WARM_TIMEOUT_MS),
    });
    await response.arrayBuffer(); // finish the render so the cache entry is written
    return { url, status: response.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[daily-refresh] warm ${url} failed:`, message);
    return { url, status: message };
  }
};

export const GET = async (req: NextRequest): Promise<NextResponse> => {
  if (!isAuthorized(req)) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const run = req.nextUrl.searchParams.get("run") === "result" ? "result" : "midnight";
  const today = getISTDate();
  const [{ lottery }, bumpers] = await Promise.all([getDayDraw(today), getUpcomingBumpers(today)]);
  const yesterday = addDays(today, -1);
  const yesterdayLottery = (await getDayDraw(yesterday)).lottery;

  // Every page whose title or content depends on what day it is.
  const pagePaths = [
    "/",
    "/yesterday",
    "/results",
    `/results/${today.slice(0, 7)}`,
    "/lotteries",
    "/bumper",
    "/schedule",
    lotteryPath(lottery.code),
    lotteryPath(lottery.code, today),
    lotteryPath(yesterdayLottery.code, yesterday),
    ...bumpers.map((bumper) => lotteryPath(bumper.lottery.code, bumper.date)),
  ];
  const filePaths = ["/sitemap.xml", "/feed.xml"];

  // Pages are stored per language under /{locale}/... (English as /en/... internally).
  const cachePaths = [
    ...LOCALES.flatMap((locale) => pagePaths.map((path) => `/${locale}${path === "/" ? "" : path}`)),
    ...filePaths,
  ];
  const revalidated = cachePaths.filter((path) => {
    try {
      revalidatePath(path);
      return true;
    } catch (err: unknown) {
      console.error(`[daily-refresh] revalidatePath(${path}) failed:`, err instanceof Error ? err.message : String(err));
      return false;
    }
  });

  // Requested on this deployment's own address so it works before the domain is connected.
  // English pages plus every language's homepage and yesterday page (the ones that carry the date
  // in their title); the rest rebuild on their first visit. Two passes: the first renders the new
  // day, the second confirms the cached copy.
  const origin = req.nextUrl.origin;
  const warmPaths = [
    ...pagePaths,
    ...filePaths,
    ...LOCALES.filter((locale) => locale !== DEFAULT_LOCALE).flatMap((locale) =>
      ["/", "/yesterday"].map((path) => localizePath(locale, path)),
    ),
  ];
  const urls = warmPaths.map((path) => `${origin}${path === "/" ? "" : path}`);
  const firstPass = await Promise.all(urls.map(warm));
  await new Promise((resolve) => setTimeout(resolve, 3000));
  const secondPass = await Promise.all(urls.map(warm));
  const homeOk = [firstPass, secondPass].some((pass) => pass[0]?.status === 200);

  // Search engines are told only once the fresh pages are really being served.
  const skipped: PingResult = { success: false, error: "skipped: homepage not refreshed", count: 0 };
  const notifyUrls = LOCALES.flatMap((locale) => pagePaths.map((path) => absoluteUrl(path, locale)));
  const [indexNow, feedHub] = homeOk ? await Promise.all([submitToIndexNow(notifyUrls), pingFeedHub()]) : [skipped, skipped];

  const summary = `[daily-refresh] run=${run} ${today} (${lottery.name}): ${revalidated.length} paths, homepage ${homeOk ? "OK" : "FAILED"}, IndexNow ${indexNow.status ?? indexNow.error}, feed hub ${feedHub.status ?? feedHub.error}`;
  if (homeOk) console.info(summary);
  else console.error(summary);

  return NextResponse.json(
    { success: homeOk, run, today, lottery: lottery.code, revalidated: revalidated.length, warmed: secondPass, indexNow, feedHub },
    { status: homeOk ? 200 : 503 },
  );
};
