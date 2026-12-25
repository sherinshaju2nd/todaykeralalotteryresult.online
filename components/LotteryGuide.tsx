import Faq from "@/components/Faq";
import Link from "@/components/Link";
import ResultList from "@/components/ResultList";
import { hasFirstPrize, type Draw } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t, tCount } from "@/lib/i18n/t";
import { WEEKDAYS, type Lottery } from "@/lib/lotteries";
import { getPrizeTiers, type PrizeTier } from "@/lib/prizes";
import { lotteryPath } from "@/lib/site";
import { screenTab } from "@/lib/screenTabs";
import { titleCase } from "@/lib/text";
import { DRAW_TIME_LABEL, addDays } from "@/lib/time";
import type { FaqItem } from "@/sites/config";

export interface GuideProps {
  lottery: Lottery;
  /** The newest draw with its prize lists, if any has been published. */
  latest: Draw | null;
  /** Older draws, newest first. */
  earlier: Draw[];
  /** Date of the next draw, when it is known. */
  nextDate: string | null;
  /** Draw number the next draw should carry ("" when unknown). */
  nextCode: string;
}

/** The next date on which a weekly lottery is drawn. Today counts until its result is in. */
export const nextWeeklyDate = (today: string, day: string, drawnAlready: boolean): string | null => {
  const dates = Array.from({ length: 8 }, (_, offset) => addDays(today, offset));
  return dates.find((date, offset) => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] === day && !(offset === 0 && drawnAlready)) ?? null;
};

/** "Saturday, 26 December 2026". */
const longDate = (date: string): string => `${formatWeekday(date)}, ${formatDate(date)}`;

/** Tabs of a lottery's screen on phones. */
export const GUIDE_TABS = [
  screenTab("latest", t("Latest")),
  screenTab("day", t("Draw day"), ["next-heading", "day-heading", "last-heading"]),
  screenTab("check", t("Check ticket"), ["check-heading"]),
  screenTab("earlier", t("Earlier"), ["history-heading", "faq-heading"]),
];

export const buildLotteryFaq = ({ lottery, latest }: GuideProps): FaqItem[] => {
  const name = lottery.name;
  const time = lottery.isBumper ? "2:00 PM" : DRAW_TIME_LABEL;
  return [
    {
      q: t("What time does the {name} result come out?", { name }),
      a: t("The {name} draw begins at {time}; the first prize number is usually announced within the first few minutes, and the complete list is ready approximately an hour later.", { name, time }),
    },
    {
      q: t("Can I follow the {name} draw live on this site?", { name }),
      a: t("On the day of the draw, open the {name} draw page from the link near the top of this page, which checks automatically for new numbers every 20 seconds from 1:55 PM, so there is no need to reload.", { name }),
    },
    {
      q: t("Why is today's {name} result not here yet?", { name }),
      a: t("Either the draw has not started yet or the numbers are still being announced, and occasionally a public holiday or a hartal moves the draw to a later date."),
    },
    {
      q: t("Which {name} draw came last?", { name }),
      a: latest
        ? t("The most recent {name} draw was {code}, held on {date}, and its complete result is available from the list of earlier draws on this page.", { name, code: latest.draw_code, date: longDate(latest.draw_date) })
        : t("No {name} draw has been added to this site yet.", { name }),
    },
    {
      q: t("Where is the {name} draw held?", { name }),
      a: t("The draw is conducted at Gorky Bhavan in Thiruvananthapuram, in front of a panel of judges, and members of the public are allowed to watch."),
    },
  ];
};

/**
 * Today site: the lottery page built around its draw day. It names the next draw, walks through
 * the afternoon, and then tells the story of the last draw in a few lines.
 */
const LotteryGuide = (props: GuideProps) => {
  const { lottery, latest, earlier, nextDate, nextCode } = props;
  const name = lottery.name;
  const time = lottery.isBumper ? "2:00 PM" : DRAW_TIME_LABEL;
  const tiers = latest ? getPrizeTiers(latest) : [];
  const numbers = tiers.reduce((sum, { tickets }) => sum + tickets.length, 0);
  const first = tiers.find(({ key }) => key === "1st");
  const place = latest ? titleCase(latest.first.location) : "";
  return (
    <>
      <section className="prose" aria-labelledby="next-heading">
        <h2 id="next-heading">{nextDate ? t("Next {name} draw: {date}", { name, date: longDate(nextDate) }) : t("Next {name} draw", { name })}</h2>
        {nextDate ? (
          <p>
            {t("The next {name} draw takes place on {date} at {time}.", { name, date: longDate(nextDate), time })}{" "}
            {nextCode ? t("It is expected to be draw number {code}.", { code: nextCode }) : ""}{" "}
            {t("Keep your ticket within reach that afternoon, because the first prize number is usually announced within a few minutes of the beginning.")}
          </p>
        ) : (
          <p>{t("The date of the next {name} draw has not been announced so far, and it will appear here as soon as the department confirms it.", { name })}</p>
        )}
      </section>

      <section className="prose" aria-labelledby="day-heading">
        <h2 id="day-heading">{t("{name} draw day, from start to end", { name })}</h2>
        <p>{t("Almost every draw day follows the same pattern, although the times below are only a guide and a long draw can delay the later steps.")}</p>
        <ol className="day-timeline">
          <li>
            <span className="dt-time">{t("Morning")}</span>
            <span>{t("Agents continue to sell tickets for that day's draw until shortly before it begins.")}</span>
          </li>
          <li>
            <span className="dt-time">{time}</span>
            <span>{t("The draw opens at Gorky Bhavan, and the first prize number is normally drawn at the very beginning.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("Next hour")}</span>
            <span>{t("The remaining prizes are announced one level after another, and each new number is added to the draw page.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("Late afternoon")}</span>
            <span>{t("The department releases its complete official result, and we compare our list with it.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("After that")}</span>
            <span>{t("Winners sign their tickets and begin the claim, while smaller prizes can be collected from any authorised agent.")}</span>
          </li>
        </ol>
        <p>
          {t(
            "Numbers published during the afternoon are provisional until the official list is released, so a number may occasionally be corrected later in the evening. If your ticket appears to have won, compare it once more with the official result before making any arrangements.",
          )}
        </p>
      </section>

      {latest ? (
        <section className="prose" aria-labelledby="last-heading">
          <h2 id="last-heading">{t("What happened in {name} {code}", { name, code: latest.draw_code })}</h2>
          <p>
            {t("The most recent {name} draw was {code}, which took place on {date}.", { name, code: latest.draw_code, date: longDate(latest.draw_date) })}{" "}
            {first && hasFirstPrize(latest)
              ? t(place ? "Ticket {ticket} won the first prize of {amount}, and the department recorded that it was sold in {place}." : "Ticket {ticket} won the first prize of {amount}.", {
                  ticket: latest.first.ticket,
                  amount: first.amount || lottery.jackpot,
                  place,
                })
              : t("The first prize number has not been announced yet.")}{" "}
            {numbers > 1 ? t("Altogether {numbers} winning numbers were announced that day, spread across {levels} prize levels.", { numbers, levels: tiers.length }) : ""}
          </p>
          <p>
            <Link href={lotteryPath(lottery.code, latest.draw_date)}>{t("Open the {code} draw page", { code: latest.draw_code })}</Link>
          </p>
        </section>
      ) : null}

      <section aria-labelledby="history-heading">
        <h2 id="history-heading">{t("{name} results from past weeks", { name })}</h2>
        <ResultList draws={earlier} emptyText={t("No earlier draws to show yet.")} />
      </section>

      <Faq heading={t("{name} draw day: common questions", { name })} items={buildLotteryFaq(props)} />
    </>
  );
};

export default LotteryGuide;
