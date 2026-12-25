import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/Link";
import ScreenTabs from "@/components/ScreenTabs";
import ResultList from "@/components/ResultList";
import { getPostponedDraw, getRecentSummaries, hasFirstPrize, type Draw } from "@/lib/draws";
import { formatDate, formatMonth, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { getExpectedDrawCode, getPreDraws, type DatedDraw } from "@/lib/schedule";
import { fillTemplate, lotteryPath, pageMetadata, site } from "@/lib/site";
import { FIRST_MONTH, formatDrawTime, getISTDate, listMonths } from "@/lib/time";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";
import { screenTab } from "@/lib/screenTabs";

// Long default: getRecentSummaries (lib/draws.ts) lowers it to 20 s during the draw window, so
// today's draw leaves "Upcoming" soon after its result is published.
export const revalidate = 86400;

interface PageProps {
  params: Promise<{ lang: string }>;
}

/** "Kerala Jackpot Result Chart" (the chart title without a month). */
const chartName = (): string => fillTemplate(site.seo.chartTitle, { month: "" }).split(" – ")[0].trim();

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.listing);
  await initLocale(params);
  return pageMetadata({
    title: `${chartName()} – ${t("Latest Results by Date")}`,
    absoluteTitle: true,
    description: t(
      "Look up past Kerala lottery results on {site}. The newest draws come first, and every earlier month is one tap away.",
      { site: site.name },
    ),
    path: "/results",
  });
};

type UpcomingRow = DatedDraw & { code: string };

/**
 * Today's draw while its first prize is not out yet, and tomorrow's draw: both already have a
 * page with a countdown. A holiday or postponed draw is left out.
 */
const loadUpcoming = async (today: string, draws: Draw[]): Promise<UpcomingRow[]> => {
  const days = await getPreDraws(today);
  const rows = await Promise.all(
    days.map(async (day): Promise<UpcomingRow | null> => {
      const published = draws.find(({ lottery_code, draw_date }) => lottery_code === day.lottery.code && draw_date === day.date);
      if (published && hasFirstPrize(published)) return null;
      if (await getPostponedDraw(day.date, day.lottery.code)) return null;
      return { ...day, code: published?.draw_code ?? (await getExpectedDrawCode(day.lottery)) };
    }),
  );
  return rows.filter((row): row is UpcomingRow => row !== null);
};

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("latest", t("Latest")),
  screenTab("months", t("By month"), ["months-heading"]),
];

const ResultsPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.listing);
  await initLocale(params);
  const today = getISTDate();
  const draws = await getRecentSummaries(30);
  const upcoming = await loadUpcoming(today, draws);
  // A row for today without its first prize is listed as upcoming, not twice.
  const results = draws.filter((draw) => !upcoming.some(({ lottery, date }) => lottery.code === draw.lottery_code && date === draw.draw_date));
  const months = listMonths(FIRST_MONTH, today.slice(0, 7));
  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.results), path: "/results" }]} />
      <header className="page-head">
        <h1>{chartName()}</h1>
        <p className="lead">{t("The last 30 draws are below. For older results, pick a month further down.")}</p>
      </header>
      {upcoming.length > 0 ? (
        <section aria-labelledby="upcoming-heading">
          <h2 id="upcoming-heading">{t("Coming up next")}</h2>
          <ul className="result-list">
            {upcoming.map(({ lottery, date, startMinutes, code }) => (
              <li key={`${lottery.code}-${date}`}>
                <Link href={lotteryPath(lottery.code, date)}>
                  <span className="rl-date">
                    <time dateTime={date}>{formatDate(date)}</time>
                    <span className="rl-day">{date === today ? t("Today") : t("Tomorrow")}, {formatWeekday(date)}</span>
                  </span>
                  <span className="rl-name">
                    {t(lottery.name)} <span className="rl-code">{code}</span>
                  </span>
                  <span className="rl-ticket">{t("Live from {time}", { time: formatDrawTime(startMinutes) })}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <section aria-labelledby="latest-heading">
        <h2 id="latest-heading">{t("Results by day, newest first")}</h2>
        <ResultList draws={results} />
      </section>
      <section aria-labelledby="months-heading">
        <h2 id="months-heading">{t("Result chart by month")}</h2>
        <ul className="chip-links">
          {months.map((month) => (
            <li key={month}>
              <Link href={`/results/${month}`}>{formatMonth(month)}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
    </ScreenTabs>
  );
};

export default ResultsPage;
