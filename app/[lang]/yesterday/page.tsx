import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import ResultList from "@/components/ResultList";
import ScreenTabs from "@/components/ScreenTabs";
import StatusBadge, { describePostponed, postponedLabel } from "@/components/StatusBadge";
import TicketForm from "@/components/TicketForm";
import { getDrawTitle, getDrawsForDate, getPostponedDraw, getRecentSummaries } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { getDayDraw } from "@/lib/schedule";
import { fillTemplate, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { addDays, formatNumericDate, getISTDate } from "@/lib/time";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";
import { screenTab } from "@/lib/screenTabs";

export const revalidate = 86400;

const PATH = "/yesterday";

interface PageProps {
  params: Promise<{ lang: string }>;
}

/** Call after the page locale is set (initLocale). */
const load = () => {
  const date = addDays(getISTDate(), -1);
  const values = { date: formatDate(date), numeric: formatNumericDate(date), weekday: formatWeekday(date) };
  return {
    date,
    values,
    title: fillTemplate(site.seo.yesterdayTitle, values),
    description: fillTemplate(site.seo.yesterdayDescription, values),
  };
};

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  const { title, description } = load();
  return pageMetadata({ title, description, path: PATH, absoluteTitle: true });
};

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("result", t("Result")),
  screenTab("check", t("Check ticket"), ["check-heading"]),
  screenTab("earlier", t("Earlier"), ["earlier-heading"]),
];

const YesterdayPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  const { date, values, title, description } = load();
  const [draws, recent, scheduled] = await Promise.all([getDrawsForDate(date), getRecentSummaries(10), getDayDraw(date)]);
  const postponed = draws.length === 0 ? await getPostponedDraw(date, scheduled.lottery.code) : null;
  const earlier = recent.filter(({ draw_date }) => draw_date < date);

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t("Yesterday"), path: PATH }]} />
      <header className="page-head">
        <h1>{title.split(" – ")[0]}</h1>
        <p className="lead">
          <time dateTime={date}>
            {values.weekday}, {values.date}
          </time>{" "}
          ({values.numeric})
        </p>
      </header>

      {draws.length === 0 ? (
        postponed ? (
          <div className="status is-postponed">
            <div className="status-body">
              <StatusBadge kind="postponed" label={postponedLabel(postponed)} />
              <p className="status-text">{describePostponed(postponed, scheduled.lottery.name)}</p>
            </div>
          </div>
        ) : (
          <p className="empty">
            {t("There is no result for {date}. The latest results are below.", { date: values.date })}
          </p>
        )
      ) : (
        draws.map((draw) => (
          <section className="panel" key={draw.lottery_code} aria-labelledby={`draw-${draw.lottery_code}`}>
            <h2 id={`draw-${draw.lottery_code}`}>
              {t("{lottery} {code} result", { lottery: getDrawTitle(draw), code: draw.draw_code })}
            </h2>
            <FirstPrize draw={draw} />
            <PrizeTiers draw={draw} layout={site.layout.tiers} />
            <p>
              <Link className="btn btn-quiet" href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                {t("Open the {lottery} {code} page", { lottery: getDrawTitle(draw), code: draw.draw_code })}
              </Link>
            </p>
          </section>
        ))
      )}

      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">{t("Check a ticket from yesterday's draw")}</h2>
        <TicketForm />
      </section>
      <section aria-labelledby="earlier-heading">
        <h2 id="earlier-heading">{t("Results before yesterday")}</h2>
        <ResultList draws={earlier.slice(0, 7)} />
        <p>
          <Link href="/results">{t("Kerala lottery result chart by month")}</Link>
        </p>
      </section>
      <JsonLd data={webPageSchema({ path: PATH, title, description, date })} />
    </div>
    </ScreenTabs>
  );
};

export default YesterdayPage;
