import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import LiveRefresh from "@/components/LiveRefresh";
import StatusBadge, { describePostponed, postponedLabel } from "@/components/StatusBadge";
import TicketForm from "@/components/TicketForm";
import UpcomingDraw, { buildUpcomingFaq, upcomingValues, type UpcomingDrawInfo } from "@/components/UpcomingDraw";
import WeekStrip from "@/components/WeekStrip";
import {
  getDraw,
  getDrawStatus,
  getLatestDrawForLottery,
  getLotteryHistory,
  getPostponedDraw,
  hasFirstPrize,
  type Draw,
} from "@/lib/draws";
import { looksComplete } from "@/lib/home";
import type { Lottery } from "@/lib/lotteries";
import { getPrizeTiers } from "@/lib/prizes";
import { buildResultFaq } from "@/lib/resultFaq";
import { getExpectedDrawCode, getScheduledDraw } from "@/lib/schedule";
import {
  absoluteUrl,
  fillTemplate,
  lotteryFromSegment,
  lotteryPath,
  pageMetadata,
  site,
  webPageSchema,
} from "@/lib/site";
import { plural, titleCase } from "@/lib/text";
import {
  drawStartIso,
  formatDate,
  formatDrawTime,
  formatNumericDate,
  formatWeekday,
  getISTDate,
  isBeyondIndexWindow,
  isValidDate,
} from "@/lib/time";

export const revalidate = 20;

// Nothing is pre-built; each page is rendered on first visit and then cached (ISR).
export const generateStaticParams = (): { lottery: string; date: string }[] => [];

interface DrawPageProps {
  params: Promise<{ lottery: string; date: string }>;
}

const resolve = async (params: DrawPageProps["params"]) => {
  const { lottery: segment, date } = await params;
  const lottery = lotteryFromSegment(segment);
  return lottery && isValidDate(date) ? { lottery, date } : null;
};

export const generateMetadata = async ({ params }: DrawPageProps): Promise<Metadata> => {
  const resolved = await resolve(params);
  if (!resolved) return {};
  const { lottery, date } = resolved;
  const draw = await getDraw(lottery.code, date);
  const path = lotteryPath(lottery.code, date);
  if (draw) {
    // Old weekly draws stay out of the index; bumper results are searched for years and stay in.
    const noindex = !lottery.isBumper && isBeyondIndexWindow(date, getISTDate());
    return pageMetadata({ ...resultTitles(lottery, draw), path, absoluteTitle: true, noindex });
  }
  // No result yet: a scheduled draw gets its own indexable "before the draw" page.
  const upcoming = await loadUpcoming(lottery, date);
  if (!upcoming) return pageMetadata({ title: `${lottery.name} result ${formatDate(date)}`, description: "", path, noindex: true });
  const values = upcomingValues(upcoming);
  return pageMetadata({
    title: fillTemplate(site.seo.upcomingTitle, values),
    description: fillTemplate(site.seo.upcomingDescription, values),
    path,
    absoluteTitle: true,
  });
};

/** Title and description of a published result, from the site's own wording. */
const resultTitles = (lottery: Lottery, draw: Draw): { title: string; description: string } => {
  const values = {
    lottery: lottery.name,
    code: draw.draw_code,
    date: formatDate(draw.draw_date),
    numeric: formatNumericDate(draw.draw_date),
  };
  return {
    title: fillTemplate(site.seo.drawTitle, values),
    // The winning ticket in the snippet answers the search before the click.
    description: `${fillTemplate(site.seo.drawDescription, values)}${hasFirstPrize(draw) ? ` First prize: ${draw.first.ticket}.` : ""}`,
  };
};

/** Details of a draw that is scheduled (today, or an announced bumper) but has no result yet. */
const loadUpcoming = async (lottery: Lottery, date: string): Promise<UpcomingDrawInfo | null> => {
  const scheduled = await getScheduledDraw(lottery.code, date, getISTDate());
  return scheduled ? { ...scheduled, expectedCode: await getExpectedDrawCode(lottery) } : null;
};

/** A plain-language summary of this particular draw, built from its own numbers. */
const describeDraw = (draw: Draw, lotteryName: string): string => {
  const tiers = getPrizeTiers(draw);
  const total = tiers.reduce((sum, { tickets }) => sum + tickets.length, 0);
  const first = tiers.find(({ key }) => key === "1st");
  const place = titleCase(draw.first.location);
  const opening = `The ${lotteryName} ${draw.draw_code} draw was held on ${formatWeekday(draw.draw_date)}, ${formatDate(draw.draw_date)} (${formatNumericDate(draw.draw_date)}).`;
  const firstLine = first
    ? ` The first prize${first.amount ? ` of ${first.amount}` : ""} went to ticket ${first.tickets[0]}${place ? `, sold in ${place}` : ""}.`
    : " The first prize has not been announced yet.";
  const totals = total > 1 ? ` This result lists ${plural(total, "winning number")} across ${plural(tiers.length, "prize tier")}.` : "";
  return `${opening}${firstLine}${totals}`;
};

const DrawPage = async ({ params }: DrawPageProps) => {
  const resolved = await resolve(params);
  if (!resolved) notFound();
  const { lottery, date } = resolved;

  const today = getISTDate();
  const isToday = date === today;
  const [draw, history, status] = await Promise.all([
    getDraw(lottery.code, date),
    getLotteryHistory(lottery.code, 40),
    isToday ? getDrawStatus(date, lottery.code) : null,
  ]);
  // Only looked up when there is no result: a holiday or postponed day gets a notice, not a 404.
  const postponed = draw ? null : await getPostponedDraw(date, lottery.code);
  const upcoming = draw || postponed ? null : await loadUpcoming(lottery, date);
  if (!draw && !postponed && !upcoming) notFound();
  const previous = upcoming ? await getLatestDrawForLottery(lottery.code) : null;
  const complete = status === "completed" || (status !== "live" && looksComplete(draw)) || Boolean(postponed);
  const badge = postponed ? "postponed" : !isToday || (!draw && !status) ? null : complete ? "completed" : "live";

  const index = history.findIndex(({ draw_date }) => draw_date === date);
  const newer = index > 0 ? history[index - 1] : undefined;
  const older = index >= 0 ? history[index + 1] : upcoming ? history[0] : undefined;

  return (
    <div className="wrap stack">
      <WeekStrip today={today} selected={date} />
      <Breadcrumbs
        items={[
          { label: lottery.name, path: lotteryPath(lottery.code) },
          { label: formatDate(date), path: lotteryPath(lottery.code, date) },
        ]}
      />
      <header className="page-head">
        <h1>
          {lottery.name} {draw?.draw_code ?? upcoming?.expectedCode ?? ""} result
        </h1>
        <p className="lead">
          <time dateTime={date}>
            {formatWeekday(date)}, {formatDate(date)}
          </time>
          {upcoming ? `, draw at ${formatDrawTime(upcoming.startMinutes)}` : ""}
        </p>
        {badge ? <StatusBadge kind={badge} label={postponed ? postponedLabel(postponed) : undefined} /> : null}
      </header>
      {draw ? (
        <>
          <section className="panel" aria-label="Winning numbers">
            <FirstPrize draw={draw} />
            <PrizeTiers draw={draw} />
          </section>
          <section className="prose" aria-labelledby="summary-heading">
            <h2 id="summary-heading">About this draw</h2>
            <p>{describeDraw(draw, lottery.name)}</p>
            <p>
              Prizes from the 4th tier down are four-digit numbers and apply to tickets of every series. Compare your
              ticket with the Kerala Government Gazette result before claiming
              {hasFirstPrize(draw) ? "" : "; this page updates as more numbers are announced"}.
            </p>
          </section>
          <Faq heading={`${lottery.name} ${draw.draw_code} questions`} items={buildResultFaq(draw, lottery)} />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@graph": [
                ...webPageSchema({ ...resultTitles(lottery, draw), path: lotteryPath(lottery.code, date), date })["@graph"],
                {
                  "@type": "FAQPage",
                  mainEntity: buildResultFaq(draw, lottery).map(({ q, a }) => ({
                    "@type": "Question",
                    name: q,
                    acceptedAnswer: { "@type": "Answer", text: a },
                  })),
                },
              ],
            }}
          />
        </>
      ) : postponed ? (
        <p className="empty">{describePostponed(postponed, lottery.name)}</p>
      ) : upcoming ? (
        <>
          <UpcomingDraw info={upcoming} previous={previous} history={history} />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Event",
                  name: `${lottery.name} ${upcoming.expectedCode} lottery draw`.replace(/\s+/g, " "),
                  description: fillTemplate(site.seo.upcomingDescription, upcomingValues(upcoming)),
                  startDate: drawStartIso(upcoming.date, upcoming.startMinutes),
                  eventStatus: "https://schema.org/EventScheduled",
                  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
                  url: absoluteUrl(lotteryPath(lottery.code, date)),
                  image: absoluteUrl("/opengraph-image.jpg"),
                  location: {
                    "@type": "Place",
                    name: "Gorky Bhavan",
                    address: {
                      "@type": "PostalAddress",
                      streetAddress: "Near Bakery Junction",
                      addressLocality: "Thiruvananthapuram",
                      addressRegion: "Kerala",
                      addressCountry: "IN",
                    },
                  },
                  organizer: { "@type": "GovernmentOrganization", name: "Directorate of Kerala State Lotteries" },
                },
                {
                  "@type": "FAQPage",
                  mainEntity: buildUpcomingFaq(upcoming, previous).map(({ q, a }) => ({
                    "@type": "Question",
                    name: q,
                    acceptedAnswer: { "@type": "Answer", text: a },
                  })),
                },
              ],
            }}
          />
        </>
      ) : null}
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">Check your ticket</h2>
        <TicketForm />
      </section>
      <nav className="pager" aria-label="Other draws">
        {older ? (
          <Link href={lotteryPath(lottery.code, older.draw_date)}>
            Previous draw: {older.draw_code}, {formatDate(older.draw_date)}
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={lotteryPath(lottery.code, newer.draw_date)}>
            Next draw: {newer.draw_code}, {formatDate(newer.draw_date)}
          </Link>
        ) : (
          <span />
        )}
      </nav>
      {isToday ? <LiveRefresh renderedDate={today} complete={complete} /> : null}
    </div>
  );
};

export default DrawPage;
