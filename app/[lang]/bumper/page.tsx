import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import ScreenTabs from "@/components/ScreenTabs";
import Link from "@/components/Link";
import Countdown from "@/components/Countdown";
import ResultList from "@/components/ResultList";
import { getBumperSummaries, hasFirstPrize } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES } from "@/lib/lotteries";
import { getDayDraw, getUpcomingBumpers, type DatedDraw } from "@/lib/schedule";
import { fillTemplate, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { BUMPER_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";
import type { FaqItem } from "@/sites/config";
import { screenTab } from "@/lib/screenTabs";

export const revalidate = 86400;

const PATH = "/bumper";

interface PageProps {
  params: Promise<{ lang: string }>;
}

/** The year in the title follows the next announced bumper (a February draw is next year's). */
const titles = (nextDate?: string) => {
  const values = { year: (nextDate ?? getISTDate()).slice(0, 4) };
  return {
    title: fillTemplate(site.seo.bumperTitle, values),
    description: fillTemplate(site.seo.bumperDescription, values),
  };
};

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  const [next] = await getUpcomingBumpers(getISTDate());
  return pageMetadata({ ...titles(next?.date), path: PATH, absoluteTitle: true });
};

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("dates", t("Dates")),
  screenTab("results", t("Results"), ["results-heading"]),
  screenTab("questions", t("Questions"), ["faq-heading"]),
];

const BumperPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const today = getISTDate();
  const [later, results, todayDraw] = await Promise.all([getUpcomingBumpers(today), getBumperSummaries(), getDayDraw(today)]);
  // On a bumper's draw day that bumper stays the featured one all day (countdown, then live).
  const upcoming: DatedDraw[] = todayDraw.isBumper ? [{ date: today, ...todayDraw }, ...later] : later;
  const next = upcoming[0] ?? null;
  const { title, description } = titles(next?.date);
  const biggest = BUMPER_LOTTERIES.find(({ code }) => code === "TH") ?? BUMPER_LOTTERIES[0];
  const startTime = formatDrawTime(BUMPER_START_MINUTES);

  const faq: FaqItem[] = [
    {
      q: t("When is the next bumper draw?"),
      a: next
        ? t(
            "Next on the calendar is the {lottery}: {date}, {time}. Top prize {jackpot}; tickets cost {price}.",
            {
              lottery: next.lottery.name,
              date: formatDate(next.date),
              time: formatDrawTime(next.startMinutes),
              jackpot: next.lottery.jackpot,
              price: next.lottery.ticketPrice,
            },
          )
        : t("No bumper date is fixed right now. It is added to this page as soon as the department announces it."),
    },
    {
      q: t("How many bumper draws are there each year?"),
      a: t("Six, one per festival season: {list}.", { list: BUMPER_LOTTERIES.map(({ name }) => t(name)).join(", ") }),
    },
    {
      q: t("How much do bumper tickets cost?"),
      a: t("{list}. Each new edition can change the price.", {
        list: BUMPER_LOTTERIES.map(({ name, ticketPrice }) => `${t(name)} ${ticketPrice}`).join(", "),
      }),
    },
    {
      q: t("Which bumper has the largest top prize?"),
      a: t("The {lottery}, at {jackpot}.", { lottery: biggest.name, jackpot: biggest.jackpot }),
    },
    {
      q: t("What time does a bumper draw start?"),
      a: t(
        "Usually at {time} India time, at Gorky Bhavan in Thiruvananthapuram. That day's weekly lottery is not drawn; the bumper takes its place.",
        { time: startTime },
      ),
    },
  ];

  const nextDay = next ? Number(next.date.slice(8, 10)) : 0;
  const nextMonth = next ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "long", year: "numeric" }).format(new Date(`${next.date}T00:00:00Z`)) : "";
  const drawnToday = next?.date === today;

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <>
      <section className="bump-hero" aria-labelledby="bump-title">
        <div className="wrap">
          <Breadcrumbs items={[{ label: t("Bumper lotteries"), path: PATH }]} />
          <h1 id="bump-title">{title.split(/ – |: /)[0]}</h1>
          <p className="bump-lead">
            {t(
              "Six festival draws a year, each with a crore-sized first prize. Here is the next one on the calendar, how long until it starts, and where every bumper stands this season.",
            )}
          </p>

          {next ? (
            <article className="bump-next" aria-labelledby="bump-next-name">
              <div className="bump-date" aria-hidden="true">
                <span className="bd-weekday">{drawnToday ? t("Today") : formatWeekday(next.date)}</span>
                <span className="bd-day">{nextDay}</span>
                <span className="bd-month">{nextMonth}</span>
              </div>
              <div className="bump-body">
                <p className="bump-flag">{drawnToday ? t("Drawn today") : t("Next on the calendar")}</p>
                <h2 id="bump-next-name">{t(next.lottery.name)}</h2>
                <p className="bump-prize">
                  {t(next.lottery.jackpot)} <span>{t("first prize")}</span>
                </p>
                <ul className="bump-chips">
                  <li>
                    <time dateTime={next.date}>
                      {formatWeekday(next.date)}, {formatDate(next.date)}
                    </time>
                  </li>
                  <li>{t("{time} IST", { time: formatDrawTime(next.startMinutes) })}</li>
                  <li>{t("Ticket {price}", { price: next.lottery.ticketPrice })}</li>
                </ul>
                <div className="bump-clock">
                  <span className="bump-clock-label">{t("Starts in")}</span>
                  <Countdown date={next.date} startMinutes={next.startMinutes} />
                </div>
                <Link className="bump-go" href={lotteryPath(next.lottery.code, next.date)}>
                  {drawnToday ? t("Follow the {lottery} result", { lottery: next.lottery.name }) : t("Open the {lottery} draw page", { lottery: next.lottery.name })}
                </Link>
              </div>
            </article>
          ) : (
            <p className="bump-none">{t("No bumper date has been announced yet. The next one appears here as soon as the department publishes it.")}</p>
          )}
        </div>
      </section>

      <div className="wrap stack">
        <section aria-labelledby="list-heading">
          <h2 id="list-heading">{t("Kerala bumper season: dates, prizes and ticket prices")}</h2>
          <p className="lead">{t("The year's six bumpers in calendar order, with the top prize, ticket price, the next draw date once it is fixed, and the last winning ticket.")}</p>
          <ol className="season-line">
            {BUMPER_LOTTERIES.map(({ code, name, day, jackpot, ticketPrice }) => {
              const announced = upcoming.find(({ lottery }) => lottery.code === code);
              const last = results.find((draw) => draw.lottery_code === code && hasFirstPrize(draw));
              const isNext = next?.lottery.code === code;
              return (
                <li key={code} className={isNext ? "sl-stop is-next" : "sl-stop"}>
                  <span className="sl-when">{t(day)}</span>
                  <div className="sl-card">
                    {isNext ? <span className="sl-flag">{drawnToday ? t("Today") : t("Up next")}</span> : null}
                    <h3>
                      <Link href={lotteryPath(code)}>{t(name)}</Link>
                    </h3>
                    <p className="sl-prize">{t(jackpot)}</p>
                    <dl>
                      <div>
                        <dt>{t("Ticket")}</dt>
                        <dd>{ticketPrice}</dd>
                      </div>
                      <div>
                        <dt>{t("Draw date")}</dt>
                        <dd>
                          {announced ? (
                            <Link href={lotteryPath(code, announced.date)}>{formatDate(announced.date)}</Link>
                          ) : (
                            t("To be announced")
                          )}
                        </dd>
                      </div>
                      <div>
                        <dt>{t("Last winner")}</dt>
                        <dd>
                          {last ? (
                            <Link href={lotteryPath(code, last.draw_date)}>
                              {last.draw_code} · {last.first.ticket}
                            </Link>
                          ) : (
                            "–"
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading">{t("Bumper results, newest first")}</h2>
        <ResultList draws={results} emptyText={t("No bumper result is on this site yet.")} />
      </section>

      <Faq heading={t("Bumper draw questions")} items={faq} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            webPageSchema({ path: PATH, title, description, date: today })["@graph"][0],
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
    </>
    </ScreenTabs>
  );
};

export default BumperPage;
