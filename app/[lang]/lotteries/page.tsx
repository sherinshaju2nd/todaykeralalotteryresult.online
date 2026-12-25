import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import ScreenTabs from "@/components/ScreenTabs";
import Link from "@/components/Link";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { WEEKLY_LOTTERIES, getWeeklyLotteryForDate } from "@/lib/lotteries";
import { getPreDraws, type DatedDraw } from "@/lib/schedule";
import { lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";
import type { FaqItem } from "@/sites/config";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";
import { screenTab } from "@/lib/screenTabs";

const PATH = "/lotteries";

const titles = () => ({
  title: t("Kerala Lottery Week: Which Draw Is Today and Tomorrow"),
  description: t(
    "One Kerala lottery a day at 3 PM: the seven weekly draws with their day, code, top prize and ticket price, with today's and tomorrow's draw picked out.",
  ),
});

/** "Today, Saturday 19 December: Karunya at 3:00 PM." or the bumper drawn in its place. */
const describeDay = ({ lottery, date, startMinutes, isBumper }: DatedDraw, when: string): string =>
  t(
    isBumper
      ? "{when}, {weekday} {date}: no weekly draw. The {lottery} is drawn instead at {time}, top prize {jackpot}."
      : "{when}, {weekday} {date}: {lottery} at {time}. Top prize {jackpot}, ticket {price}.",
    {
      when,
      weekday: formatWeekday(date),
      date: formatDate(date),
      lottery: lottery.name,
      time: formatDrawTime(startMinutes),
      jackpot: lottery.jackpot,
      price: lottery.ticketPrice,
    },
  );

/**
 * Questions about the weekly draws, answered from the catalog and today's schedule.
 * "Jackpot" only ever means a draw's first prize here, never the name of a lottery.
 */
const buildFaq = (days: DatedDraw[], today: string): FaqItem[] => {
  const todayDraw = days.find(({ date }) => date === today);
  const tomorrowDraw = days.find(({ date }) => date > today);
  const time = formatDrawTime(DRAW_START_MINUTES);
  return [
    ...(todayDraw ? [{ q: t("What is today's Kerala lottery?"), a: describeDay(todayDraw, t("Today")) }] : []),
    ...(tomorrowDraw ? [{ q: t("What is tomorrow's Kerala lottery?"), a: describeDay(tomorrowDraw, t("Tomorrow")) }] : []),
    {
      q: t("Is there a Kerala lottery draw every day?"),
      a: t("Yes, one per day: {list}. On a bumper draw day the bumper replaces that day's weekly lottery.", {
        list: WEEKLY_LOTTERIES.map(({ name, day, code }) => `${t(name)} (${code}) on ${t(day)}`).join(", "),
      }),
    },
    {
      q: t("When do the weekly result numbers come out?"),
      a: t(
        "Each weekly draw opens at {time} India time. The first prize result number usually comes within minutes and the whole list within about an hour.",
        { time },
      ),
    },
    {
      q: t("Do all weekly lotteries have the same top prize?"),
      a: t(
        "Yes, each weekly draw's first prize is ₹1 crore. What changes between lotteries is the series letters and some of the lower prize amounts.",
      ),
    },
    {
      q: t("How much does a weekly Kerala lottery ticket cost?"),
      a: t("{price} for each of the seven weekly lotteries at the moment. The department sets the price and may revise it.", {
        price: WEEKLY_LOTTERIES[0]?.ticketPrice ?? "₹50",
      }),
    },
    {
      q: t("Where can I buy a weekly ticket?"),
      a: t("Only from licensed agents and sellers in Kerala. There is no official online sale, and this website does not sell tickets."),
    },
  ];
};

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.listing);
  await initLocale(params);
  return pageMetadata({ ...titles(), path: PATH });
};

/** A weekly lottery drawn today or tomorrow: when, and which page has its countdown. */
interface DrawMark {
  label: string;
  date: string;
  startMinutes: number;
}

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("weekly", t("Weekly lotteries")),
  screenTab("questions", t("Questions"), ["faq-heading"]),
];

/**
 * The seven weekly lotteries only (bumpers have their own page, /bumper). The lotteries drawn
 * today and tomorrow are highlighted and link straight to that draw's page.
 */
const LotteriesPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.listing);
  await initLocale(params);
  const today = getISTDate();
  // On a bumper day the weekly lottery is not drawn, so it is not marked.
  const days = await getPreDraws(today);
  const faq = buildFaq(days, today);
  const marks: Record<string, DrawMark> = Object.fromEntries(
    days
      .filter(({ isBumper }) => !isBumper)
      .map(({ lottery, date, startMinutes }) => [
        lottery.code,
        { label: date === today ? "Today" : "Tomorrow", date, startMinutes },
      ]),
  );
  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.lotteries), path: PATH }]} />
      <header className="page-head">
        <h1>{t("Kerala lottery week")}</h1>
        <p className="lead">
          {t("Seven weekly draws, one each day at 3 PM. Today's and tomorrow's are picked out; tap any card for its recent results. Bumpers have their own")}{" "}
          <Link href="/bumper">{t("bumper calendar")}</Link>.
        </p>
      </header>
      {days
        .filter(({ isBumper }) => isBumper)
        .map(({ lottery, date, startMinutes }) => (
          <p key={date} className="alert">
            {t("Bumper day {when} ({date}): the {lottery} is drawn at {time}, so there is no {weekly} draw.", {
              when: date === today ? t("Today") : t("Tomorrow"),
              date: formatDate(date),
              lottery: lottery.name,
              time: formatDrawTime(startMinutes),
              weekly: getWeeklyLotteryForDate(date).name,
            })}{" "}
            <Link href={lotteryPath(lottery.code, date)}>{t("Go to the {lottery} draw", { lottery: lottery.name })}</Link>
          </p>
        ))}
      <ul className="lottery-cards">
        {WEEKLY_LOTTERIES.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => {
          const mark = marks[code];
          return (
            <li key={code} className={mark ? "is-next" : undefined}>
              <Link href={mark ? lotteryPath(code, mark.date) : lotteryPath(code)}>
                {mark ? <span className="lc-tag">{t(mark.label)}</span> : null}
                <span className="lc-name">{t(name)}</span>
                {/* The Malayalam name under the English one. */}
                <span className="lc-ml" lang="ml">
                  {nameMl}
                </span>
                <span className="lc-meta">
                  {t("Drawn every {day} · first prize {jackpot} · ticket {price}", { day, jackpot, price: ticketPrice })}
                </span>
                {mark ? (
                  <span className="lc-next">
                    {t("{label} at {time} · {date}", {
                      label: t(mark.label),
                      date: formatDate(mark.date),
                      time: formatDrawTime(mark.startMinutes),
                    })}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
      <Faq heading={t("Questions about the weekly draws")} items={faq} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            webPageSchema({ path: PATH, ...titles(), date: today })["@graph"][0],
            {
              "@type": "FAQPage",
              mainEntity: faq.map(({ q, a }) => ({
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

export default LotteriesPage;
