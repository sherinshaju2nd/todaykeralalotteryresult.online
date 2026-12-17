/** Direct question-and-answer pairs for a published draw, built from that draw's own data. */
import { hasFirstPrize, type Draw } from "./draws";
import type { Lottery } from "./lotteries";
import { getPrizeTiers } from "./prizes";
import { titleCase } from "./text";
import { BUMPER_START_MINUTES, DRAW_START_MINUTES, formatDate, formatDrawTime, formatNumericDate, formatWeekday } from "./time";
import type { FaqItem } from "@/sites/config";

export const buildResultFaq = (draw: Draw, lottery: Lottery): FaqItem[] => {
  const name = `${lottery.name} ${draw.draw_code}`;
  const date = formatDate(draw.draw_date);
  const tiers = getPrizeTiers(draw);
  const first = tiers.find(({ key }) => key === "1st");
  const second = tiers.find(({ key }) => key === "2nd");
  const place = titleCase(draw.first.location);
  const time = formatDrawTime(lottery.isBumper ? BUMPER_START_MINUTES : DRAW_START_MINUTES);
  return [
    ...(hasFirstPrize(draw) && first
      ? [
          {
            q: `What is the ${name} first prize number?`,
            a: `The ${name} first prize${first.amount ? ` of ${first.amount}` : ""} went to ticket ${first.tickets[0]}${place ? `, sold in ${place}` : ""}. The draw was held on ${date}.`,
          },
        ]
      : []),
    ...(second
      ? [
          {
            q: `What is the ${name} second prize number?`,
            a:
              second.tickets.length === 1
                ? `The second prize${second.amount ? ` of ${second.amount}` : ""} went to ticket ${second.tickets[0]}.`
                : `${second.tickets.length} tickets won the second prize${second.amount ? ` of ${second.amount} each` : ""}. They are listed in the result above.`,
          },
        ]
      : []),
    {
      q: `When was the ${name} draw held?`,
      a: `On ${formatWeekday(draw.draw_date)}, ${date} (${formatNumericDate(draw.draw_date)}) at ${time}, at Gorky Bhavan in Thiruvananthapuram.`,
    },
    {
      q: `How do I claim a ${lottery.name} prize?`,
      a: "Prizes up to ₹5,000 are paid by any authorised lottery agent in Kerala. For larger prizes, submit the signed original ticket with ID proof to the District Lottery Office, the Directorate of Kerala State Lotteries or a bank, within the claim period printed on the ticket.",
    },
  ];
};
