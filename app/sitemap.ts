import type { MetadataRoute } from "next";
import { getAllDrawKeys } from "@/lib/draws";
import { ALL_LOTTERIES, getLotteryByCode } from "@/lib/lotteries";
import { absoluteUrl, lotteryPath } from "@/lib/site";
import { FIRST_MONTH, getISTDate, listMonths } from "@/lib/time";

export const revalidate = 3600;

const STATIC_PATHS = ["/results", "/check-ticket", "/schedule", "/lotteries", "/about", "/contact", "/privacy-policy", "/terms", "/disclaimer"];

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const today = getISTDate();
  const draws = (await getAllDrawKeys()).filter(({ lottery_code }) => Boolean(getLotteryByCode(lottery_code)));
  return [
    { url: absoluteUrl("/"), lastModified: today, changeFrequency: "daily", priority: 1 },
    ...STATIC_PATHS.map((path) => ({ url: absoluteUrl(path), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...ALL_LOTTERIES.map(({ code }) => ({
      url: absoluteUrl(lotteryPath(code)),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...listMonths(FIRST_MONTH, today.slice(0, 7)).map((month) => ({
      url: absoluteUrl(`/results/${month}`),
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...draws.map(({ lottery_code, draw_date }) => ({
      url: absoluteUrl(lotteryPath(lottery_code, draw_date)),
      lastModified: draw_date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
};

export default sitemap;
