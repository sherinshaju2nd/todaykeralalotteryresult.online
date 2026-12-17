import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Countdown from "@/components/Countdown";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import ResultList from "@/components/ResultList";
import TicketForm from "@/components/TicketForm";
import { FullResultLink } from "@/components/home/blocks";
import { getLatestDrawForLottery, getLotteryHistory } from "@/lib/draws";
import { getDayDraw, getUpcomingBumpers } from "@/lib/schedule";
import { ALL_LOTTERIES } from "@/lib/lotteries";
import JsonLd from "@/components/JsonLd";
import { fillTemplate, lotteryFromSegment, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { DRAW_TIME_LABEL, formatDate, formatDrawTime, formatWeekday, getISTDate } from "@/lib/time";

export const revalidate = 60;

interface LotteryPageProps {
  params: Promise<{ lottery: string }>;
}

export const generateStaticParams = (): { lottery: string }[] =>
  ALL_LOTTERIES.map(({ slug }) => ({ lottery: `${slug}${site.slugSuffix}` }));

export const generateMetadata = async ({ params }: LotteryPageProps): Promise<Metadata> => {
  const { lottery: segment } = await params;
  const lottery = lotteryFromSegment(segment);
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
  const { lottery: segment } = await params;
  const lottery = lotteryFromSegment(segment);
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

  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: "Lotteries", path: "/lotteries" }, { label: lottery.name, path: lotteryPath(lottery.code) }]} />
      <header className="page-head">
        <h1>{fillTemplate(site.seo.lotteryTitle, { lottery: lottery.name }).split(" – ")[0]}</h1>
        <p className="lead" lang="ml">
          {lottery.nameMl}
        </p>
      </header>
      <dl className="facts">
        <div>
          <dt>{lottery.isBumper ? "Usual draw month" : "Draw day"}</dt>
          <dd>{lottery.isBumper ? lottery.day : `Every ${lottery.day}, ${DRAW_TIME_LABEL}`}</dd>
        </div>
        <div>
          <dt>First prize</dt>
          <dd>{lottery.jackpot}</dd>
        </div>
        <div>
          <dt>Ticket price</dt>
          <dd>{lottery.ticketPrice}</dd>
        </div>
      </dl>
      {nextDraw ? (
        <div className="status">
          <div className="status-body">
            <p className="status-text">
              {drawnToday ? "Today's" : "Next"} {lottery.name} draw:{" "}
              <time dateTime={nextDraw.date}>
                {formatWeekday(nextDraw.date)}, {formatDate(nextDraw.date)}
              </time>{" "}
              at {formatDrawTime(nextDraw.startMinutes)}.
            </p>
            <Link className="status-link" href={lotteryPath(lottery.code, nextDraw.date)}>
              {lottery.name} draw details, countdown and result
            </Link>
          </div>
          <Countdown date={nextDraw.date} startMinutes={nextDraw.startMinutes} />
        </div>
      ) : null}
      {latest ? (
        <section className="panel" aria-labelledby="latest-heading">
          <h2 id="latest-heading">
            Latest draw: {latest.draw_code}, {formatWeekday(latest.draw_date)} {formatDate(latest.draw_date)}
          </h2>
          <FirstPrize draw={latest} />
          <PrizeTiers draw={latest} />
          <FullResultLink draw={latest} label="Open this draw's page" />
        </section>
      ) : (
        <p className="empty">
          No {lottery.name} result has been published here yet. It will appear after the next draw.
        </p>
      )}
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">Check a {lottery.name} ticket</h2>
        <TicketForm />
      </section>
      <section aria-labelledby="history-heading">
        <h2 id="history-heading">Earlier {lottery.name} draws</h2>
        <ResultList draws={earlier} emptyText="No earlier draws to show yet." />
      </section>
      <JsonLd
        data={webPageSchema({
          path: lotteryPath(lottery.code),
          title: fillTemplate(site.seo.lotteryTitle, { lottery: lottery.name }),
          description: fillTemplate(site.seo.lotteryDescription, { lottery: lottery.name }),
          date: latest?.draw_date,
        })}
      />
    </div>
  );
};

export default LotteryPage;
