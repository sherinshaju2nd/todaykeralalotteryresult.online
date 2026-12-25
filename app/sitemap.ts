import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getAllDrawKeys, getRecentSummaries } from "@/lib/draws";
import { ALL_LOTTERIES, getLotteryByCode } from "@/lib/lotteries";
import { getUpcomingDraws } from "@/lib/schedule";
import { absoluteUrl, lotteryPath } from "@/lib/site";
import { FIRST_MONTH, getISTDate, isBeyondIndexWindow, listMonths } from "@/lib/time";

const STATIC_PATHS = ["/bumper", "/check-ticket", "/schedule", "/lotteries", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer"];

type Entry = Omit<MetadataRoute.Sitemap[number], "url"> & { path: string };

/** One sitemap entry per page. */
const toSitemapEntry = ({ path, ...rest }: Entry): MetadataRoute.Sitemap[number] => ({ url: absoluteUrl(path), ...rest });

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  // Built per request from cached data, so crawlers never get a copy from an earlier day.
  await connection();
  const today = getISTDate();
  // The full list is cached for a day; the recent one, shared with the pages, adds the newest results.
  const [allKeys, recent] = await Promise.all([getAllDrawKeys(), getRecentSummaries()]);
  const keys = new Map([...allKeys, ...recent].map(({ lottery_code, draw_date }) => [`${lottery_code}|${draw_date}`, { lottery_code, draw_date }]));
  /** Date of the newest draw that passes the test: when a page listing those draws last changed. */
  const latest = (test: (draw: { lottery_code: string; draw_date: string }) => boolean = () => true): string | undefined =>
    [...keys.values()].filter(test).map(({ draw_date }) => draw_date).sort().at(-1);
  // Only draws that are indexable: every bumper, and weekly draws inside the index window.
  const draws = [...keys.values()].filter(({ lottery_code, draw_date }) => {
    const lottery = getLotteryByCode(lottery_code);
    return Boolean(lottery) && (lottery?.isBumper || !isBeyondIndexWindow(draw_date, today));
  });
  // Today's draw and announced bumpers have a page before any result is published.
  const upcoming = (await getUpcomingDraws(today)).filter(
    ({ lottery, date }) => !draws.some((draw) => draw.lottery_code === lottery.code && draw.draw_date === date),
  );
  const entries: Entry[] = [
    { path: "/", lastModified: today, changeFrequency: "daily", priority: 1 },
    { path: "/yesterday", lastModified: today, changeFrequency: "daily", priority: 0.8 },
    { path: "/results", lastModified: latest(), changeFrequency: "daily", priority: 0.7 },
    ...STATIC_PATHS.map((path) => ({ path, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...ALL_LOTTERIES.map(({ code }) => ({
      path: lotteryPath(code),
      lastModified: latest(({ lottery_code }) => lottery_code === code),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...listMonths(FIRST_MONTH, today.slice(0, 7)).map((month) => ({
      path: `/results/${month}`,
      lastModified: latest(({ draw_date }) => draw_date.startsWith(month)),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...upcoming.map(({ lottery, date }) => ({
      path: lotteryPath(lottery.code, date),
      lastModified: today,
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...draws.map(({ lottery_code, draw_date }) => ({
      path: lotteryPath(lottery_code, draw_date),
      lastModified: draw_date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
  return entries.map(toSitemapEntry);
};

export default sitemap;
