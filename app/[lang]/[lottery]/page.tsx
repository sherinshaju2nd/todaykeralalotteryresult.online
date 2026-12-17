import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Countdown from "@/components/Countdown";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import ResultList from "@/components/ResultList";
import TicketForm from "@/components/TicketForm";
import { FullResultLink } from "@/components/home/blocks";
import { getLatestDrawForLottery, getLotteryHistory } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { DEFAULT_LOCALE, LOCALES } from "@/lib/i18n/config";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { ALL_LOTTERIES } from "@/lib/lotteries";
import { getDayDraw, getUpcomingBumpers } from "@/lib/schedule";
import { fillTemplate, lotteryFromSegment, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";

export const revalidate = 60;

interface LotteryPageProps {
  params: Promise<{ lang: string; lottery: string }>;
}

export const generateStaticParams = (): { lang: string; lottery: string }[] =>
  LOCALES.flatMap((lang) => ALL_LOTTERIES.map(({ slug }) => ({ lang, lottery: `${slug}${site.slugSuffix}` })));

export const generateMetadata = async ({ params }: LotteryPageProps): Promise<Metadata> => {
  await initLocale(params);
  const lottery = lotteryFromSegment((await params).lottery);
  if (!lottery) return {};
  const values = { lottery: lottery.name };
  return pageMetadata({
    title: fillTemplate(site.seo.lotteryTitle, values),
    description: fillTemplate(site.seo.lotteryDescription, values),
    path: lotteryPath(lottery.code),
    absoluteTitle: true,
  });
};

const LotteryPage = async ({ params }: LotteryPageProps) => {
  await initLocale(params);
  const lottery = lotteryFromSegment((await params).lottery);
  if (!lottery) notFound();

  const today = getISTDate();
  const [latest, history, todayDraw, upcomingBumpers] = await Promise.all([
    getLatestDrawForLottery(lottery.code),
    getLotteryHistory(lottery.code, 40),
    getDayDraw(today),
    getUpcomingBumpers(today),
  ]);
  // The next draw that already has its own page: today's (until its result is in) or an announced bumper.
  const drawnToday = todayDraw.lottery.code === lottery.code && latest?.draw_date !== today;
  const nextDraw = drawnToday
    ? { date: today, ...todayDraw }
    : upcomingBumpers.find((bumper) => bumper.lottery.code === lottery.code);
  const earlier = history.filter(({ draw_date }) => draw_date !== latest?.draw_date);
  const name = lottery.name;
  const title = fillTemplate(site.seo.lotteryTitle, { lottery: name });

  return (
    <div className="wrap stack">
      <Breadcrumbs
        items={[
          { label: t(site.nav.lotteries), path: "/lotteries" },
          { label: t(name), path: lotteryPath(lottery.code) },
        ]}
      />
      <header className="page-head">
        <h1>{title.split(" – ")[0]}</h1>
        {/* The other-script name: Malayalam on the English page, English on translated pages. */}
        <p className="lead" lang={getLocale() === DEFAULT_LOCALE ? "ml" : "en"}>
          {getLocale() === DEFAULT_LOCALE ? lottery.nameMl : name}
        </p>
      </header>
      <dl className="facts">
        <div>
          <dt>{lottery.isBumper ? t("Usual draw month") : t("Draw day")}</dt>
          <dd>
            {lottery.isBumper
              ? t(lottery.day)
              : t("Every {day}, {time}", { day: lottery.day, time: formatDrawTime(DRAW_START_MINUTES) })}
          </dd>
        </div>
        <div>
          <dt>{t("First prize")}</dt>
          <dd>{t(lottery.jackpot)}</dd>
        </div>
        <div>
          <dt>{t("Ticket price")}</dt>
          <dd>{lottery.ticketPrice}</dd>
        </div>
      </dl>
      {nextDraw ? (
        <div className="status">
          <div className="status-body">
            <p className="status-text">
              {t(drawnToday ? "Today's {lottery} draw: {weekday}, {date} at {time}." : "Next {lottery} draw: {weekday}, {date} at {time}.", {
                lottery: name,
                weekday: formatWeekday(nextDraw.date),
                date: formatDate(nextDraw.date),
                time: formatDrawTime(nextDraw.startMinutes),
              })}
            </p>
            <Link className="status-link" href={lotteryPath(lottery.code, nextDraw.date)}>
              {t("{lottery} draw details, countdown and result", { lottery: name })}
            </Link>
          </div>
          <Countdown date={nextDraw.date} startMinutes={nextDraw.startMinutes} />
        </div>
      ) : null}
      {latest ? (
        <section className="panel" aria-labelledby="latest-heading">
          <h2 id="latest-heading">
            {t("Latest draw: {code}, {weekday} {date}", {
              code: latest.draw_code,
              weekday: formatWeekday(latest.draw_date),
              date: formatDate(latest.draw_date),
            })}
          </h2>
          <FirstPrize draw={latest} />
          <PrizeTiers draw={latest} layout={site.layout.tiers} />
          <FullResultLink draw={latest} label="Open this draw's page" />
        </section>
      ) : (
        <p className="empty">
          {t("No {lottery} result has been published here yet. It will appear after the next draw.", { lottery: name })}
        </p>
      )}
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">{t("Check a {lottery} ticket", { lottery: name })}</h2>
        <TicketForm />
      </section>
      <section aria-labelledby="history-heading">
        <h2 id="history-heading">{t("Earlier {lottery} draws", { lottery: name })}</h2>
        <ResultList draws={earlier} emptyText={t("No earlier draws to show yet.")} />
      </section>
      <JsonLd
        data={webPageSchema({
          path: lotteryPath(lottery.code),
          title,
          description: fillTemplate(site.seo.lotteryDescription, { lottery: name }),
          date: latest?.draw_date,
        })}
      />
    </div>
  );
};

export default LotteryPage;
