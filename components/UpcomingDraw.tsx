import Link from "next/link";
import Countdown from "./Countdown";
import Faq from "./Faq";
import ResultList from "./ResultList";
import { hasFirstPrize, type Draw } from "@/lib/draws";
import { getPrizeTiers } from "@/lib/prizes";
import type { DatedDraw } from "@/lib/schedule";
import { fillTemplate, lotteryPath, site } from "@/lib/site";
import { plural, titleCase } from "@/lib/text";
import { formatDate, formatDrawTime, formatWeekday } from "@/lib/time";
import type { FaqItem } from "@/sites/config";

export interface UpcomingDrawInfo extends DatedDraw {
  /** Draw number this draw is expected to carry ("KN-554"), or "" when it cannot be worked out. */
  expectedCode: string;
}

/** Values for the {placeholders} in the site's upcoming-draw titles and descriptions. */
export const upcomingValues = ({ lottery, date, startMinutes, expectedCode }: UpcomingDrawInfo): Record<string, string> => ({
  lottery: lottery.name,
  code: expectedCode,
  date: formatDate(date),
  weekday: formatWeekday(date),
  time: formatDrawTime(startMinutes),
  jackpot: lottery.jackpot,
});

/** How long after the start the complete result is normally out. */
const RESULT_MINUTES = 90;

/** Questions people search for before a draw, answered from this draw's own details. */
export const buildUpcomingFaq = (info: UpcomingDrawInfo, previous: Draw | null): FaqItem[] => {
  const { lottery, startMinutes } = info;
  const { code, date, weekday, time } = upcomingValues(info);
  const name = `${lottery.name} ${code}`.trim();
  const place = titleCase(previous?.first.location);
  return [
    {
      q: `When is the ${name} draw?`,
      a: `The ${name} draw is on ${weekday}, ${date} at ${time} Indian time. It is held at Gorky Bhavan, near Bakery Junction in Thiruvananthapuram.`,
    },
    {
      q: `What is the first prize of ${name}?`,
      a: `The first prize is ${lottery.jackpot}. A ${lottery.name} ticket costs ${lottery.ticketPrice}.`,
    },
    {
      q: `What time is the ${lottery.name} result published?`,
      a: `The first prize is usually announced within minutes of the ${time} start. The complete ${lottery.name} result is normally out by about ${formatDrawTime(startMinutes + RESULT_MINUTES)}.`,
    },
    {
      q: `Where can I check the ${name} result?`,
      a: `On this page. The winning numbers are added here while the draw runs, and you can type your ticket number into the checker to compare it. Confirm any prize with the Kerala Government Gazette result before you claim.`,
    },
    ...(previous && hasFirstPrize(previous)
      ? [
          {
            q: `What was the last ${lottery.name} result?`,
            a: `The last draw was ${previous.draw_code} on ${formatDate(previous.draw_date)}. The first prize went to ticket ${previous.first.ticket}${place ? `, sold in ${place}` : ""}.`,
          },
        ]
      : []),
  ];
};

/**
 * The page of a draw that has not happened yet: countdown, draw facts, prize structure from the
 * last draw, the previous result and the questions people ask beforehand. The same URL shows the
 * result once the draw starts.
 */
const UpcomingDraw = ({ info, previous, history }: { info: UpcomingDrawInfo; previous: Draw | null; history: Draw[] }) => {
  const { lottery, date, startMinutes, isBumper } = info;
  const values = upcomingValues(info);
  const name = `${lottery.name} ${values.code}`.trim();
  const tiers = previous ? getPrizeTiers(previous) : [];

  return (
    <>
      <section className="upcoming panel" aria-labelledby="countdown-heading">
        <h2 id="countdown-heading">{name} draw starts in</h2>
        <Countdown date={date} startMinutes={startMinutes} />
        <p>{fillTemplate(site.seo.upcomingLead, values)}</p>
      </section>

      <dl className="facts">
        <div>
          <dt>Draw date</dt>
          <dd>
            <time dateTime={date}>
              {values.weekday}, {values.date}
            </time>
          </dd>
        </div>
        <div>
          <dt>Draw time</dt>
          <dd>{values.time} IST</dd>
        </div>
        {values.code ? (
          <div>
            <dt>Expected draw number</dt>
            <dd>{values.code}</dd>
          </div>
        ) : null}
        <div>
          <dt>First prize</dt>
          <dd>{lottery.jackpot}</dd>
        </div>
        <div>
          <dt>Ticket price</dt>
          <dd>{lottery.ticketPrice}</dd>
        </div>
        <div>
          <dt>Venue</dt>
          <dd>Gorky Bhavan, Thiruvananthapuram</dd>
        </div>
      </dl>

      {previous && tiers.length > 0 ? (
        <section aria-labelledby="structure-heading">
          <h2 id="structure-heading">{lottery.name} prize structure</h2>
          <p className="lead">
            Prize amounts from the last {lottery.name} draw, {previous.draw_code}.
            {isBumper ? " The department can change them for a new bumper, so check the back of your ticket." : ""}
          </p>
          <div className="sheet-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Prize</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Drawn last time</th>
                </tr>
              </thead>
              <tbody>
                {tiers.map(({ key, label, amount, tickets }) => (
                  <tr key={key}>
                    <th scope="row">{label}</th>
                    <td>{amount || "–"}</td>
                    <td>{plural(tickets.length, /[A-Z]/i.test(tickets[0] ?? "") ? "ticket" : "number")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {previous && hasFirstPrize(previous) ? (
        <section className="prose" aria-labelledby="last-heading">
          <h2 id="last-heading">Last {lottery.name} result</h2>
          <p>
            {lottery.name} {previous.draw_code} was drawn on {formatWeekday(previous.draw_date)},{" "}
            {formatDate(previous.draw_date)}. The first prize went to ticket <strong>{previous.first.ticket}</strong>
            {previous.first.location ? `, sold in ${titleCase(previous.first.location)}` : ""}.
          </p>
          <p>
            <Link href={lotteryPath(lottery.code, previous.draw_date)}>
              See the full {lottery.name} {previous.draw_code} result
            </Link>
          </p>
        </section>
      ) : null}

      {history.length > 0 ? (
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading">Recent {lottery.name} first prize numbers</h2>
          <ResultList draws={history.slice(0, 6)} />
        </section>
      ) : null}

      <section className="prose" aria-labelledby="how-heading">
        <h2 id="how-heading">How to check the {name} result</h2>
        <p>
          Keep your ticket ready before {values.time} on {values.date}. The first prize number is announced first and
          appears at the top of this page. The 2nd and 3rd prizes and the consolation prize follow, and the four-digit
          lower prizes are added over the next hour.
        </p>
        <p>
          For the top prizes your series letters and all six digits must match. For the lower prizes only the last
          four digits count, in any series. You can also type your number into the ticket checker below once the
          result is out.
        </p>
      </section>

      <Faq heading={`${name} questions`} items={buildUpcomingFaq(info, previous)} />
    </>
  );
};

export default UpcomingDraw;
