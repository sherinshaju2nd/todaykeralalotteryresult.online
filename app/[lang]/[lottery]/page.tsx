import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import Countdown from "@/components/Countdown";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import LotteryGuide, { GUIDE_TABS, buildLotteryFaq, nextWeeklyDate, type GuideProps } from "@/components/LotteryGuide";
import ScreenTabs from "@/components/ScreenTabs";
import TicketForm from "@/components/TicketForm";
import { FullResultLink } from "@/components/home/blocks";
import { getLatestDrawForLottery, getLotteryHistory } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { LOCALES } from "@/lib/i18n/config";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { ALL_LOTTERIES } from "@/lib/lotteries";
import { getDayDraw, getExpectedDrawCode, getUpcomingBumpers } from "@/lib/schedule";
import { fillTemplate, lotteryFromSegment, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";

export const revalidate = 86400;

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
  const [latest, history, todayDraw, upcomingBumpers, nextCode] = await Promise.all([
    getLatestDrawForLottery(lottery.code),
    getLotteryHistory(lottery.code, 40),
    getDayDraw(today),
    getUpcomingBumpers(today),
    getExpectedDrawCode(lottery),
  ]);
  // The next draw that already has its own page: today's (until its result is in) or an announced bumper.
  const drawnToday = todayDraw.lottery.code === lottery.code && latest?.draw_date !== today;
  const nextDraw = drawnToday
    ? { date: today, ...todayDraw }
    : upcomingBumpers.find((bumper) => bumper.lottery.code === lottery.code);
  const earlier = history.filter(({ draw_date }) => draw_date !== latest?.draw_date);
  const name = lottery.name;
  const title = fillTemplate(site.seo.lotteryTitle, { lottery: name });
  const guide: GuideProps = {
    lottery,
    latest,
    earlier,
    nextCode,
    nextDate: lottery.isBumper
      ? (upcomingBumpers.find((bumper) => bumper.lottery.code === lottery.code)?.date ?? null)
      : nextWeeklyDate(today, lottery.day, latest?.draw_date === today),
  };

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={GUIDE_TABS}>
    <div className="wrap stack">
      <Breadcrumbs
        items={[
          { label: t(site.nav.lotteries), path: "/lotteries" },
          { label: t(name), path: lotteryPath(lottery.code) },
        ]}
      />
      <header className="page-head">
        <h1>{title.split(" – ")[0]}</h1>
        {/* The Malayalam name under the English one. */}
        <p className="lead" lang="ml">
          {lottery.nameMl}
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
              {t(drawnToday ? "Today ({weekday}, {date}) {lottery} goes live at {time}." : "Coming up: {lottery} on {weekday}, {date}, drawn at {time}.", {
                lottery: name,
                weekday: formatWeekday(nextDraw.date),
                date: formatDate(nextDraw.date),
                time: formatDrawTime(nextDraw.startMinutes),
              })}
            </p>
            <Link className="status-link" href={lotteryPath(lottery.code, nextDraw.date)}>
              {t("{lottery} draw page: countdown, details and result", { lottery: name })}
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
          {t("There is no {lottery} result on this site yet. It will show up once the next draw is held.", { lottery: name })}
        </p>
      )}
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">{t("Check a {lottery} ticket", { lottery: name })}</h2>
        <TicketForm />
      </section>
      <LotteryGuide {...guide} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            ...webPageSchema({
          path: lotteryPath(lottery.code),
          title,
          description: fillTemplate(site.seo.lotteryDescription, { lottery: name }),
          date: latest?.draw_date,
        })["@graph"],
            {
              "@type": "FAQPage",
              mainEntity: buildLotteryFaq(guide).map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ],
        }}
      />
    </div>
    </ScreenTabs>
  );
};

export default LotteryPage;
