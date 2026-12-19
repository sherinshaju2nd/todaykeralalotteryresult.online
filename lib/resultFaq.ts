/** Direct question-and-answer pairs for a published draw, built from that draw's own data. */
import { hasFirstPrize, type Draw } from "./draws";
import { formatDate, formatWeekday } from "./i18n/format";
import { t } from "./i18n/t";
import type { Lottery } from "./lotteries";
import { getPrizeTiers } from "./prizes";
import { titleCase } from "./text";
import { BUMPER_START_MINUTES, DRAW_START_MINUTES, formatDrawTime, formatNumericDate } from "./time";
import type { FaqItem } from "@/sites/config";

export const buildResultFaq = (draw: Draw, lottery: Lottery): FaqItem[] => {
  const tiers = getPrizeTiers(draw);
  const first = tiers.find(({ key }) => key === "1st");
  const second = tiers.find(({ key }) => key === "2nd");
  const place = titleCase(draw.first.location);
  const values = {
    lottery: lottery.name,
    code: draw.draw_code,
    date: formatDate(draw.draw_date),
    weekday: formatWeekday(draw.draw_date),
    numeric: formatNumericDate(draw.draw_date),
    time: formatDrawTime(lottery.isBumper ? BUMPER_START_MINUTES : DRAW_START_MINUTES),
    ticket: first?.tickets[0],
    // Older rows may lack the amount; the catalog's first prize stands in.
    amount: first?.amount || lottery.jackpot,
    place,
  };
  return [
    ...(hasFirstPrize(draw) && first
      ? [
          {
            q: t("What is the {lottery} {code} first prize result number?", values),
            a: t(
              place
                ? "In the {lottery} {code} draw on {date}, ticket {ticket}, sold in {place}, won the {amount} first prize."
                : "In the {lottery} {code} draw on {date}, ticket {ticket} won the {amount} first prize.",
              values,
            ),
          },
        ]
      : []),
    ...(second
      ? [
          {
            q: t("What is the {lottery} {code} second prize result number?", values),
            a:
              second.tickets.length === 1
                ? t("The {amount} second prize went to ticket number {ticket}.", { amount: second.amount, ticket: second.tickets[0] })
                : t("The second prize of {amount} went to {count} tickets, each listed in the result above.", {
                    count: second.tickets.length,
                    amount: second.amount,
                  }),
          },
        ]
      : []),
    {
      q: t("What day was {lottery} {code} drawn?", values),
      a: t("It was held at Gorky Bhavan, Thiruvananthapuram, on {weekday}, {date} ({numeric}) at {time}.", values),
    },
    {
      q: t("How do I claim a {lottery} prize?", values),
      a: t(
        "Prizes of ₹5,000 or less can be collected from any authorised lottery agent in Kerala. Larger prizes need the signed original ticket and ID proof, submitted to the District Lottery Office, the Directorate of Kerala State Lotteries or a bank within the claim period printed on the ticket.",
      ),
    },
  ];
};
