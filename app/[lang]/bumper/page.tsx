import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import { getBumperSummaries, hasFirstPrize } from "@/lib/draws";
import { formatDate } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES } from "@/lib/lotteries";
import { getUpcomingBumpers } from "@/lib/schedule";
import { fillTemplate, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { BUMPER_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";
import type { FaqItem } from "@/sites/config";

export const revalidate = 3600;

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

const BumperPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const today = getISTDate();
  const [upcoming, results] = await Promise.all([getUpcomingBumpers(today), getBumperSummaries()]);
  const next = upcoming[0] ?? null;
  const { title, description } = titles(next?.date);
  const biggest = BUMPER_LOTTERIES.find(({ code }) => code === "TH") ?? BUMPER_LOTTERIES[0];
  const startTime = formatDrawTime(BUMPER_START_MINUTES);

  const faq: FaqItem[] = [
    {
      q: t("When is the next Kerala bumper lottery draw?"),
      a: next
        ? t(
            "The next announced bumper is the {lottery}, drawn on {date} at {time}. First prize {jackpot}, ticket price {price}.",
            {
              lottery: next.lottery.name,
              date: formatDate(next.date),
              time: formatDrawTime(next.startMinutes),
              jackpot: next.lottery.jackpot,
              price: next.lottery.ticketPrice,
            },
          )
        : t("No bumper draw date is announced at the moment. The date is added here as soon as the department publishes it."),
    },
    {
      q: t("How many bumper lotteries does Kerala have in a year?"),
      a: t("Six: {list}.", { list: BUMPER_LOTTERIES.map(({ name }) => t(name)).join(", ") }),
    },
    {
      q: t("What is the ticket price of Kerala bumper lotteries?"),
      a: t("{list}. Prices can change with each year's edition.", {
        list: BUMPER_LOTTERIES.map(({ name, ticketPrice }) => `${t(name)} ${ticketPrice}`).join(", "),
      }),
    },
    {
      q: t("Which Kerala bumper lottery has the biggest first prize?"),
      a: t("The {lottery}, with a first prize of {jackpot}.", { lottery: biggest.name, jackpot: biggest.jackpot }),
    },
    {
      q: t("What time are Kerala bumper lottery results announced?"),
      a: t(
        "Bumper draws start at {time} Indian time at Gorky Bhavan, Thiruvananthapuram. On a bumper day the bumper is drawn in place of that day's weekly lottery.",
        { time: startTime },
      ),
    },
  ];

  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t("Bumper lotteries"), path: PATH }]} />
      <header className="page-head">
        <h1>{title.split(/ – |: /)[0]}</h1>
        <p className="lead">
          {t(
            "Kerala runs six bumper lotteries a year. This page lists the next draw date, first prize and ticket price of each one, with every bumper result published here.",
          )}
        </p>
      </header>

      <NextBumper bumper={next} />

      <section aria-labelledby="list-heading">
        <h2 id="list-heading">{t("Kerala bumper lottery dates and ticket price list")}</h2>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Bumper")}</th>
                <th scope="col">{t("Usual month")}</th>
                <th scope="col">{t("First prize")}</th>
                <th scope="col">{t("Ticket price")}</th>
                <th scope="col">{t("Next draw date")}</th>
                <th scope="col">{t("Last result")}</th>
              </tr>
            </thead>
            <tbody>
              {BUMPER_LOTTERIES.map(({ code, name, day, jackpot, ticketPrice }) => {
                const announced = upcoming.find(({ lottery }) => lottery.code === code);
                const last = results.find((draw) => draw.lottery_code === code && hasFirstPrize(draw));
                return (
                  <tr key={code}>
                    <th scope="row">
                      <Link href={lotteryPath(code)}>{t(name)}</Link>
                    </th>
                    <td>{t(day)}</td>
                    <td>{t(jackpot)}</td>
                    <td>{ticketPrice}</td>
                    <td>
                      {announced ? (
                        <Link href={lotteryPath(code, announced.date)}>{formatDate(announced.date)}</Link>
                      ) : (
                        t("Not announced yet")
                      )}
                    </td>
                    <td>
                      {last ? (
                        <Link href={lotteryPath(code, last.draw_date)}>
                          {last.draw_code}: {last.first.ticket}
                        </Link>
                      ) : (
                        "–"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading">{t("Kerala bumper lottery result chart")}</h2>
        <ResultList draws={results} emptyText={t("No bumper result has been published here yet.")} />
      </section>

      <Faq heading={t("Kerala bumper lottery questions")} items={faq} />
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
  );
};

export default BumperPage;
