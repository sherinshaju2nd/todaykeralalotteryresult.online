import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import LiveRefresh from "@/components/LiveRefresh";
import ScreenTabs from "@/components/ScreenTabs";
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
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t, tCount } from "@/lib/i18n/t";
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
import { titleCase } from "@/lib/text";
import {
  drawStartIso,
  formatDrawTime,
  formatNumericDate,
  getDrawPhase,
  getISTDate,
  isBeyondIndexWindow,
  isValidDate,
} from "@/lib/time";
import { dateCacheFloor, setCacheFloor } from "@/lib/cacheScope";
import { screenTab } from "@/lib/screenTabs";

export const revalidate = 86400;

// Nothing is pre-built; each page is rendered on first visit and then cached (ISR).
export const generateStaticParams = (): { lang: string; lottery: string; date: string }[] => [];

interface DrawPageProps {
  params: Promise<{ lang: string; lottery: string; date: string }>;
}

const resolve = async (params: DrawPageProps["params"]) => {
  await initLocale(params);
  const { lottery: segment, date } = await params;
  const lottery = lotteryFromSegment(segment);
  return lottery && isValidDate(date) ? { lottery, date } : null;
};

/** Title and description of a published result, from the site's own wording. */
const resultTitles = (lottery: Lottery, draw: Draw): { title: string; description: string } => {
  const values = {
    lottery: lottery.name,
    code: draw.draw_code,
    date: formatDate(draw.draw_date),
    numeric: formatNumericDate(draw.draw_date),
  };
  // The winning ticket in the snippet answers the search before the click.
  const ticket = hasFirstPrize(draw) ? ` ${t("Top prize ticket: {ticket}.", { ticket: draw.first.ticket })}` : "";
  return {
    title: fillTemplate(site.seo.drawTitle, values),
    description: `${fillTemplate(site.seo.drawDescription, values)}${ticket}`,
  };
};

/** Details of a draw that is scheduled (today, or an announced bumper) but has no result yet. */
const loadUpcoming = async (lottery: Lottery, date: string): Promise<UpcomingDrawInfo | null> => {
  const scheduled = await getScheduledDraw(lottery.code, date, getISTDate());
  return scheduled ? { ...scheduled, expectedCode: await getExpectedDrawCode(lottery) } : null;
};

export const generateMetadata = async ({ params }: DrawPageProps): Promise<Metadata> => {
  const resolved = await resolve(params);
  if (!resolved) return {};
  const { lottery, date } = resolved;
  setCacheFloor(dateCacheFloor(date));
  const draw = await getDraw(lottery.code, date);
  const path = lotteryPath(lottery.code, date);
  if (draw) {
    // Old weekly draws stay out of the index; bumper results are searched for years and stay in.
    const noindex = !lottery.isBumper && isBeyondIndexWindow(date, getISTDate());
    return pageMetadata({ ...resultTitles(lottery, draw), path, absoluteTitle: true, noindex });
  }
  // No result yet: a scheduled draw gets its own indexable "before the draw" page.
  const upcoming = await loadUpcoming(lottery, date);
  if (!upcoming) {
    return pageMetadata({
      title: t("{lottery} result {date}", { lottery: lottery.name, date: formatDate(date) }),
      description: "",
      path,
      noindex: true,
    });
  }
  const values = upcomingValues(upcoming);
  return pageMetadata({
    title: fillTemplate(site.seo.upcomingTitle, values),
    description: fillTemplate(site.seo.upcomingDescription, values),
    path,
    absoluteTitle: true,
  });
};

/** A plain-language summary of this particular draw, built from its own numbers. */
const describeDraw = (draw: Draw, lottery: Lottery): string => {
  const tiers = getPrizeTiers(draw);
  const total = tiers.reduce((sum, { tickets }) => sum + tickets.length, 0);
  const first = tiers.find(({ key }) => key === "1st");
  const place = titleCase(draw.first.location);
  const values = {
    lottery: lottery.name,
    code: draw.draw_code,
    weekday: formatWeekday(draw.draw_date),
    date: formatDate(draw.draw_date),
    numeric: formatNumericDate(draw.draw_date),
    // Older rows may lack the amount; the catalog's first prize stands in.
    amount: first?.amount || lottery.jackpot,
    ticket: first?.tickets[0],
    place,
  };
  const opening = t("This {lottery} {code} draw took place on {weekday}, {date} ({numeric}).", values);
  const firstLine = first
    ? t(
        place
          ? "The {amount} first prize was won by ticket {ticket}, which was sold in {place}."
          : "The {amount} first prize was won by ticket {ticket}.",
        values,
      )
    : t("The first prize number is not out yet.");
  const totals =
    total > 1
      ? ` ${t("In all, the result has {numbers} spread over {tiers}.", {
          numbers: tCount(total, "{count} winning number", "{count} winning numbers"),
          tiers: tCount(tiers.length, "{count} prize tier", "{count} prize tiers"),
        })}`
      : "";
  return `${opening} ${firstLine}${totals}`;
};

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("numbers", t("Numbers")),
  screenTab("check", t("Check ticket"), ["check-heading"]),
  screenTab("about", t("About"), ["summary-heading", "faq-heading"]),
];

const DrawPage = async ({ params }: DrawPageProps) => {
  const resolved = await resolve(params);
  if (!resolved) notFound();
  const { lottery, date } = resolved;
  setCacheFloor(dateCacheFloor(date));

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
  const code = draw?.draw_code ?? upcoming?.expectedCode ?? "";

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={draw ? TABS : []}>
    <div className="wrap stack">
      {site.layout.weekStrip ? <WeekStrip today={today} selected={date} /> : null}
      <Breadcrumbs
        items={[
          { label: t(lottery.name), path: lotteryPath(lottery.code) },
          { label: formatDate(date), path: lotteryPath(lottery.code, date) },
        ]}
      />
      <header className="page-head">
        <h1>{t("{lottery} {code} result", { lottery: lottery.name, code }).replace(/\s+/g, " ")}</h1>
        <p className="lead">
          <time dateTime={date}>
            {formatWeekday(date)}, {formatDate(date)}
          </time>
          {upcoming ? `, ${formatDrawTime(upcoming.startMinutes)}` : ""}
        </p>
        {badge ? <StatusBadge kind={badge} label={postponed ? postponedLabel(postponed) : undefined} /> : null}
      </header>
      {draw ? (
        <>
          <section className="panel" aria-labelledby="numbers-heading">
            <h2 id="numbers-heading" className="visually-hidden">
              {t("Winning numbers")}
            </h2>
            <FirstPrize draw={draw} />
            <PrizeTiers draw={draw} layout={site.layout.tiers} />
          </section>
          <section className="prose" aria-labelledby="summary-heading">
            <h2 id="summary-heading">{t("About this draw")}</h2>
            <p>{describeDraw(draw, lottery)}</p>
            <p>
              {t(
                "From the 4th prize downwards the winning numbers have four digits and count for tickets in any series. Before you claim, check your ticket against the result in the Kerala Government Gazette.",
              )}
              {hasFirstPrize(draw) ? "" : ` ${t("As the draw goes on, each newly read number is added here.")}`}
            </p>
          </section>
          <Faq
            heading={t("{lottery} {code} questions", { lottery: lottery.name, code: draw.draw_code })}
            items={buildResultFaq(draw, lottery)}
          />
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
          <UpcomingDraw
            info={upcoming}
            previous={previous}
            history={history}
            started={isToday && getDrawPhase(new Date(), upcoming.startMinutes) !== "before"}
          />
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Event",
                  name: t("{name} lottery draw", { name: `${t(lottery.name)} ${upcoming.expectedCode}`.trim() }),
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
        <h2 id="check-heading">{t("Check your ticket")}</h2>
        <TicketForm />
      </section>
      <nav className="pager" aria-label={t("Other draws")}>
        {older ? (
          <Link href={lotteryPath(lottery.code, older.draw_date)}>
            {t("Previous draw: {code}, {date}", { code: older.draw_code, date: formatDate(older.draw_date) })}
          </Link>
        ) : (
          <span />
        )}
        {newer ? (
          <Link href={lotteryPath(lottery.code, newer.draw_date)}>
            {t("Next draw: {code}, {date}", { code: newer.draw_code, date: formatDate(newer.draw_date) })}
          </Link>
        ) : (
          <span />
        )}
      </nav>
      {isToday ? <LiveRefresh renderedDate={today} complete={complete} /> : null}
    </div>
    </ScreenTabs>
  );
};

export default DrawPage;
