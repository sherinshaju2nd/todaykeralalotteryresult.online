import type { MetadataRoute } from "next";
import { getAllDrawKeys } from "@/lib/draws";
import { DEFAULT_LOCALE, LOCALES, LOCALE_META } from "@/lib/i18n/config";
import { ALL_LOTTERIES, getLotteryByCode } from "@/lib/lotteries";
import { getUpcomingDraws } from "@/lib/schedule";
import { absoluteUrl, lotteryPath } from "@/lib/site";
import { FIRST_MONTH, getISTDate, isBeyondIndexWindow, listMonths } from "@/lib/time";

export const revalidate = 3600;

const STATIC_PATHS = ["/yesterday", "/bumper", "/results", "/check-ticket", "/schedule", "/lotteries", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer"];

type Entry = Omit<MetadataRoute.Sitemap[number], "url" | "alternates"> & { path: string };

/** One sitemap entry per page: the English URL, with every language version listed as an alternate. */
const toSitemapEntry = ({ path, ...rest }: Entry): MetadataRoute.Sitemap[number] => ({
  url: absoluteUrl(path, DEFAULT_LOCALE),
  ...rest,
  alternates: {
    languages: Object.fromEntries(LOCALES.map((locale) => [LOCALE_META[locale].hreflang, absoluteUrl(path, locale)])),
  },
});

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const today = getISTDate();
  // Only draws that are indexable: every bumper, and weekly draws inside the index window.
  const draws = (await getAllDrawKeys()).filter(({ lottery_code, draw_date }) => {
    const lottery = getLotteryByCode(lottery_code);
    return Boolean(lottery) && (lottery?.isBumper || !isBeyondIndexWindow(draw_date, today));
  });
  // Today's draw and announced bumpers have a page before any result is published.
  const upcoming = (await getUpcomingDraws(today)).filter(
    ({ lottery, date }) => !draws.some((draw) => draw.lottery_code === lottery.code && draw.draw_date === date),
  );
  const entries: Entry[] = [
    { path: "/", lastModified: today, changeFrequency: "daily", priority: 1 },
    ...STATIC_PATHS.map((path) => ({ path, changeFrequency: "monthly" as const, priority: 0.5 })),
    ...ALL_LOTTERIES.map(({ code }) => ({ path: lotteryPath(code), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...listMonths(FIRST_MONTH, today.slice(0, 7)).map((month) => ({
      path: `/results/${month}`,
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
