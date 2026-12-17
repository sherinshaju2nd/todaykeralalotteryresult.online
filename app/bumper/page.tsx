import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import { getBumperSummaries, hasFirstPrize } from "@/lib/draws";
import { BUMPER_LOTTERIES } from "@/lib/lotteries";
import { getUpcomingBumpers } from "@/lib/schedule";
import { fillTemplate, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { formatDate, formatDrawTime, getISTDate, BUMPER_START_MINUTES } from "@/lib/time";
import type { FaqItem } from "@/sites/config";

export const revalidate = 3600;

const PATH = "/bumper";

/** The year in the title follows the next announced bumper (a February draw is next year's). */
const titles = (nextDate?: string) => {
  const values = { year: (nextDate ?? getISTDate()).slice(0, 4) };
  return {
    title: fillTemplate(site.seo.bumperTitle, values),
    description: fillTemplate(site.seo.bumperDescription, values),
  };
};

export const generateMetadata = async (): Promise<Metadata> => {
  const [next] = await getUpcomingBumpers(getISTDate());
  return pageMetadata({ ...titles(next?.date), path: PATH, absoluteTitle: true });
};

const BumperPage = async () => {
  const today = getISTDate();
  const [upcoming, results] = await Promise.all([getUpcomingBumpers(today), getBumperSummaries()]);
  const next = upcoming[0] ?? null;
  const { title, description } = titles(next?.date);
  const biggest = BUMPER_LOTTERIES.find(({ code }) => code === "TH") ?? BUMPER_LOTTERIES[0];

  const faq: FaqItem[] = [
    {
      q: "When is the next Kerala bumper lottery draw?",
      a: next
        ? `The next announced bumper is the ${next.lottery.name}, drawn on ${formatDate(next.date)} at ${formatDrawTime(next.startMinutes)}. First prize ${next.lottery.jackpot}, ticket price ${next.lottery.ticketPrice}.`
        : "No bumper draw date is announced at the moment. The date is added here as soon as the department publishes it.",
    },
    {
      q: "How many bumper lotteries does Kerala have in a year?",
      a: `Six: ${BUMPER_LOTTERIES.map(({ name }) => name).join(", ")}.`,
    },
    {
      q: "What is the ticket price of Kerala bumper lotteries?",
      a: `${BUMPER_LOTTERIES.map(({ name, ticketPrice }) => `${name} ${ticketPrice}`).join(", ")}. Prices can change with each year's edition.`,
    },
    {
      q: "Which Kerala bumper lottery has the biggest first prize?",
      a: `The ${biggest.name}, with a first prize of ${biggest.jackpot}.`,
    },
    {
      q: "What time are Kerala bumper lottery results announced?",
      a: `Bumper draws start at ${formatDrawTime(BUMPER_START_MINUTES)} Indian time at Gorky Bhavan, Thiruvananthapuram. On a bumper day the bumper is drawn in place of that day's weekly lottery.`,
    },
  ];

  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: "Bumper lotteries", path: PATH }]} />
      <header className="page-head">
        <h1>{title.split(/ – |: /)[0]}</h1>
        <p className="lead">
          Kerala runs six bumper lotteries a year. This page lists the next draw date, first prize and ticket price of
          each one, with every bumper result published here.
        </p>
      </header>

      <NextBumper bumper={next} />

      <section aria-labelledby="list-heading">
        <h2 id="list-heading">Kerala bumper lottery dates and ticket price list</h2>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Bumper</th>
                <th scope="col">Usual month</th>
                <th scope="col">First prize</th>
                <th scope="col">Ticket price</th>
                <th scope="col">Next draw date</th>
                <th scope="col">Last result</th>
              </tr>
            </thead>
            <tbody>
              {BUMPER_LOTTERIES.map(({ code, name, day, jackpot, ticketPrice }) => {
                const announced = upcoming.find(({ lottery }) => lottery.code === code);
                const last = results.find((draw) => draw.lottery_code === code && hasFirstPrize(draw));
                return (
                  <tr key={code}>
                    <th scope="row">
                      <Link href={lotteryPath(code)}>{name}</Link>
                    </th>
                    <td>{day}</td>
                    <td>{jackpot}</td>
                    <td>{ticketPrice}</td>
                    <td>
                      {announced ? (
                        <Link href={lotteryPath(code, announced.date)}>{formatDate(announced.date)}</Link>
                      ) : (
                        "Not announced yet"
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
        <h2 id="results-heading">Kerala bumper lottery result chart</h2>
        <ResultList draws={results} emptyText="No bumper result has been published here yet." />
      </section>

      <Faq heading="Kerala bumper lottery questions" items={faq} />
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
