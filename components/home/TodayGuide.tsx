/**
 * The long homepage text of todaykeralalotteryresult.online, written around following today's
 * draw live from 3 PM, and filled with today's draw. Content rule: "jackpot" only ever means the
 * first prize of a Kerala State Lottery draw, never the name of a lottery.
 */
import type { ReactNode } from "react";
import Link from "@/components/Link";
import { describePostponed } from "@/components/StatusBadge";
import TicketForm from "@/components/TicketForm";
import { getDrawTitle, hasFirstPrize, type Draw } from "@/lib/draws";
import type { HomeData } from "@/lib/home";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { WEEKLY_LOTTERIES, getWeeklyLotteryForDate, type Lottery } from "@/lib/lotteries";
import { formatAmount, getPrizeTiers, type PrizeTier } from "@/lib/prizes";
import { lotteryPath } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, formatNumericDate } from "@/lib/time";

/** Where the Kerala State Lotteries Department publishes each official result sheet. */
const OFFICIAL_RESULTS_URL = "https://statelottery.kerala.gov.in/index.php/lottery-result-view";

const CRORE_WORDS: Record<number, string> = {
  1: "one",
  10: "ten",
  12: "twelve",
  20: "twenty",
  25: "twenty-five",
  30: "thirty",
};

/** "₹1 Crore" → "₹1,00,00,000 (one crore)". Anything it cannot read comes back unchanged. */
const spellCrore = (amount: string): string => {
  const match = amount.match(/([\d.]+)\s*crore/i);
  if (!match) return amount;
  const crore = Number(match[1]);
  const figure = new Intl.NumberFormat("en-IN").format(Math.round(crore * 10_000_000));
  return `₹${figure} (${CRORE_WORDS[crore] ?? match[1]} crore)`;
};

/** Rupees in "₹1,00,00,000" or "₹1 Crore", or NaN. */
const toRupees = (amount: string): number => {
  const crore = amount.match(/([\d.]+)\s*crore/i);
  if (crore) return Math.round(Number(crore[1]) * 10_000_000);
  const digits = amount.replace(/[^\d]/g, "");
  return digits ? Number(digits) : Number.NaN;
};

/** "19 Dec 2026, 10:42 AM": when this copy of the page was built, India time. */
const builtAt = (now: Date): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes): string => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("day")} ${part("month")} ${part("year")}, ${part("hour")}:${part("minute")} ${part("dayPeriod").toUpperCase()}`;
};

const LOWER = ["4th", "5th", "6th", "7th", "8th", "9th"] as const;

interface Row {
  key: string;
  tier: string;
  amount: string;
  numbers: string;
}

/**
 * Today's result in five rows. Before a tier is drawn its numbers read "after {time}"; amounts not
 * published yet come from the last draw of the same lottery, whose structure rarely changes.
 */
const todayRows = (draw: Draw | null, reference: Draw | null, lottery: Lottery, time: string): Row[] => {
  const tiers = draw ? getPrizeTiers(draw) : [];
  const tier = (key: PrizeTier["key"]) => tiers.find((entry) => entry.key === key);
  const amount = (key: string): string => formatAmount(draw?.prizes?.amounts?.[key] || reference?.prizes?.amounts?.[key]) || "–";
  const pending = t("After {time}", { time });
  const list = (entry: PrizeTier | undefined): string => (entry ? entry.tickets.join(", ") : pending);
  const lowerAmounts = LOWER.map(amount).filter((value) => value !== "–");
  const lowerCount = tiers.filter(({ key }) => (LOWER as readonly string[]).includes(key)).reduce((sum, { tickets }) => sum + tickets.length, 0);
  const published = formatAmount(draw?.prizes?.amounts?.["1st"]);
  const firstAmount = !published || toRupees(published) === toRupees(lottery.jackpot) ? spellCrore(lottery.jackpot) : published;
  const first = tier("1st");
  const lowest = lowerAmounts[lowerAmounts.length - 1];
  return [
    { key: "1st", tier: t("First prize (the jackpot)"), amount: firstAmount, numbers: first && draw && hasFirstPrize(draw) ? first.tickets[0] : pending },
    { key: "consolation", tier: t("Consolation"), amount: amount("consolation"), numbers: list(tier("consolation")) },
    { key: "2nd", tier: t("Second prize"), amount: amount("2nd"), numbers: list(tier("2nd")) },
    { key: "3rd", tier: t("Third prize"), amount: amount("3rd"), numbers: list(tier("3rd")) },
    {
      key: "lower",
      tier: t("Fourth to ninth prizes"),
      amount: lowerAmounts.length === 0 ? "–" : lowerAmounts[0] === lowest ? lowerAmounts[0] : t("{high} down to {low}", { high: lowerAmounts[0], low: lowest }),
      numbers: lowerCount > 0 ? t("{count} four-digit result numbers in the list above", { count: lowerCount }) : pending,
    },
  ];
};

const BUMPER_SEASON: ReadonlyArray<{ name: string; when: string; why: string; latest: string }> = [
  { name: "Christmas-New Year Bumper", when: "January–February", why: "Christmas and the New Year", latest: "2026-27 (BR-113): ₹25 crore top prize, drawn 1 February 2027" },
  { name: "Summer Bumper", when: "March", why: "the summer school break", latest: "Check the department's notice for this year's edition" },
  { name: "Vishu Bumper", when: "April–May", why: "Vishu, the Malayalam New Year", latest: "2026 (BR-109): ₹12 crore top prize, drawn 23 May 2026" },
  { name: "Monsoon Bumper", when: "June–July", why: "the monsoon months", latest: "2026 (BR-110): ₹10 crore top prize" },
  { name: "Thiruvonam (Onam) Bumper", when: "September–early October", why: "Onam, Kerala's harvest festival", latest: "2026: ₹30 crore top prize, drawn 26 September 2026" },
  { name: "Pooja Bumper", when: "October–December", why: "the Pooja and Navaratri season", latest: "2026 (BR-112): ₹12 crore top prize, drawn 28 November 2026" },
];

const Block = ({ id, heading, children, className = "prose" }: { id: string; heading: string; children: ReactNode; className?: string }) => (
  <section className={className} aria-labelledby={id}>
    <h2 id={id}>{heading}</h2>
    {children}
  </section>
);

/** Short opening text, right under the live board and the result panel. */
export const TodayIntro = ({ data }: { data: HomeData }) => {
  const { today, todayLottery, todayCode, startMinutes } = data;
  const name = `${t(todayLottery.name)} ${todayCode}`.trim();
  return (
    <section className="prose intro-today" aria-label={t("About today's draw")}>
      <p>
        {t("This page follows one thing: the")} <strong>{t("today Kerala lottery result")}</strong>.{" "}
        {t("On {weekday}, {date} ({numeric}) that is the", {
          weekday: formatWeekday(today),
          date: formatDate(today),
          numeric: formatNumericDate(today),
        })}{" "}
        <strong>{name}</strong> {t("draw, starting at {time}. From then on the", { time: formatDrawTime(startMinutes) })}{" "}
        <strong>{t("3 PM live")}</strong>{" "}
        {t("result numbers are added above, tier by tier, in the order they are read out at Gorky Bhavan.")}
      </p>
      <p>
        {t(
          "Every result number here is copied from the result published by the Kerala State Lotteries Department. We are a private, independent website: we do not run a lottery, sell tickets or take any payment. A \"jackpot\" on this site simply means the first prize of a draw.",
        )}
      </p>
      <p className="legal-updated">{t("Page built {time} (India time)", { time: builtAt(new Date()) })}</p>
    </section>
  );
};

/** Everything from today's result table down to the archive. */
const TodayGuide = ({ data }: { data: HomeData }) => {
  const { today, todayLottery, todayCode, todayDraw, lastOfTodayLottery, startMinutes, postponed, recent } = data;
  const lotteryName = t(todayLottery.name);
  const name = `${lotteryName} ${todayCode}`.trim();
  const weekday = formatWeekday(today);
  const longDate = formatDate(today);
  const numeric = formatNumericDate(today);
  const dashed = numeric.replace(/\./g, "-");
  const time = formatDrawTime(startMinutes);
  const rows = todayRows(todayDraw, lastOfTodayLottery, todayLottery, time);
  const archive = recent.filter(({ draw_date }) => draw_date < today).slice(0, 6);
  const skippedWeekly = todayLottery.isBumper ? t(getWeeklyLotteryForDate(today).name) : "";

  return (
    <>
      <Block id="numbers-heading" heading={t("Today Kerala Lottery Result {date}: {name} Result Numbers", { date: dashed, name })} className="stack">
        <p>
          {t("The quick view of the")} <strong>{t("today Kerala lottery result")}</strong>{" "}
          {t("for {name}. Each line fills in during the {time} draw; until then it shows when to expect it.", { name, time })}
        </p>
        {postponed && !todayDraw ? (
          <p className="empty">{describePostponed(postponed, todayLottery.name)}</p>
        ) : (
          <div className="sheet-scroll">
            <table className="today-table">
              <caption>{t("{name} · {weekday} {numeric} · draw {time}", { name, weekday, numeric, time })}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("Prize tier")}</th>
                  <th scope="col">{t("Amount")}</th>
                  <th scope="col">{t("Result number")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ key, tier, amount, numbers }) => (
                  <tr key={key}>
                    <th scope="row">{tier}</th>
                    <td>{amount}</td>
                    <td>{numbers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="legal-note">
          {t("Treat these numbers as a quick check. Before claiming anything, compare your ticket with the department's official result or the Kerala Government Gazette.")}
        </p>
      </Block>

      <Block id="timeline-heading" heading={t("Draw Day Timeline: How the 3 PM Live Result Unfolds")}>
        <p>{t("Every draw day follows roughly the same rhythm. The times below are the usual pattern, not a promise: a long draw or a technical delay can shift them.")}</p>
        <ol className="day-timeline">
          <li>
            <span className="dt-time">{t("1:55 PM")}</span>
            <span>{t("This page switches to live mode and starts checking for new result numbers every 20 seconds.")}</span>
          </li>
          <li>
            <span className="dt-time">{time}</span>
            <span>{t("The draw opens at Gorky Bhavan in Thiruvananthapuram, in front of the judges and the public.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("A few minutes later")}</span>
            <span>{t("The first prize result number is announced. It appears at the top of this page as soon as it reaches us.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("Next")}</span>
            <span>{t("The consolation numbers follow, then the second and third prizes.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("Within about an hour")}</span>
            <span>{t("The four-digit lower tiers, from the fourth prize down, are read out and the list is complete.")}</span>
          </li>
          <li>
            <span className="dt-time">{t("Around 4 PM")}</span>
            <span>{t("The department usually publishes its official result sheet. The Kerala Government Gazette carries it later.")}</span>
          </li>
        </ol>
      </Block>

      <Block id="glance-heading" heading={t("{name} at a Glance: Time, Venue and Ticket Price", { name })}>
        <dl className="facts">
          <div>
            <dt>{t("Lottery")}</dt>
            <dd>{lotteryName}</dd>
          </div>
          {todayCode ? (
            <div>
              <dt>{t("Draw number")}</dt>
              <dd>
                {todayCode} / {todayCode.replace("-", ".")}
              </dd>
            </div>
          ) : null}
          <div>
            <dt>{t("Draw date")}</dt>
            <dd>
              <time dateTime={today}>
                {weekday}, {longDate} ({dashed})
              </time>
            </dd>
          </div>
          <div>
            <dt>{t("Start time")}</dt>
            <dd>{time} IST</dd>
          </div>
          <div>
            <dt>{t("Held at")}</dt>
            <dd>{t("Gorky Bhavan, near Bakery Junction, Thiruvananthapuram")}</dd>
          </div>
          <div>
            <dt>{t("Ticket")}</dt>
            <dd>{todayLottery.ticketPrice}</dd>
          </div>
          <div>
            <dt>{t("Top prize")}</dt>
            <dd>{spellCrore(todayLottery.jackpot)}</dd>
          </div>
          <div>
            <dt>{t("Run by")}</dt>
            <dd>{t("Directorate of Kerala State Lotteries, Government of Kerala")}</dd>
          </div>
        </dl>
      </Block>

      <Block id="winner-heading" heading={t("Is My Ticket a Winner? Matching the Result Number")} className="panel">
        <ul className="prose">
          <li>{t("Top three prizes and consolation: the series letters and all six digits must be exactly the same.")}</li>
          <li>{t("Consolation: same six digits as the first prize, different series letters.")}</li>
          <li>{t("Fourth prize and below: only the last four digits matter, whatever the series.")}</li>
          <li>{t("A match? Sign the back of the ticket, keep it flat and dry, and do not hand it to anyone you do not know.")}</li>
          <li>{t("No match today? The ticket only counts for its own draw date, so it will not win in a later draw.")}</li>
        </ul>
        <h3>{t("Type your number")}</h3>
        <TicketForm />
      </Block>

      <Block id="sheet-heading" heading={t("Official {name} Result Sheet", { name })}>
        <p>
          {t(
            "The department's own result sheet is the final word. Use the numbers above for a fast first look, then confirm on the official page. If anything ever differs, go by the official sheet.",
          )}
        </p>
        <p>
          <a className="btn btn-quiet" href={OFFICIAL_RESULTS_URL} target="_blank" rel="noopener noreferrer">
            {t("Open the official result page")}
          </a>
        </p>
      </Block>

      <Block id="watch-heading" heading={t("Watching Today's Draw: Live Telecast and Streams")}>
        <p>
          {t(
            "Kerala draws are public events, and over the years the department has made them available on Malayalam TV and online. Which channel carries a draw can change from year to year, so look for the department's own announcement. We do not stream or rebroadcast the draw; this page gives you the",
          )}{" "}
          <strong>{t("3 PM live")}</strong> {t("result numbers in writing, which is easier to check against a ticket.")}
        </p>
      </Block>

      <Block id="tiers-explained-heading" heading={t("Kerala Lottery Prize Tiers Explained")}>
        <p>
          {t(
            "Each ticket carries two series letters and six digits. One random draw decides every tier: the first prize (the draw's jackpot) goes to a single ticket, the consolation prize to the same six digits in the other series, and the second and third prizes to their own full ticket numbers.",
          )}
        </p>
        <p>
          {t(
            "From the fourth prize down, the winning entries are four-digit numbers. Any ticket of any series that ends in one of them wins that tier. Amounts vary between lotteries and are sometimes revised, so the printed back of your ticket and the official notice are the reference.",
          )}
        </p>
      </Block>

      <Block id="week-heading" heading={t("Which Kerala Lottery Is Drawn Each Day?")} className="sched">
        <p>
          {t("Seven lotteries share the week, one per day, each with its own two-letter code. All of them are drawn at {time}.", {
            time: formatDrawTime(DRAW_START_MINUTES),
          })}
          {todayLottery.isBumper ? ` ${t("Today is different: the {lottery} replaces the {weekly} draw.", { lottery: lotteryName, weekly: skippedWeekly })}` : ""}
        </p>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Day")}</th>
                <th scope="col">{t("Lottery")}</th>
                <th scope="col">{t("Code")}</th>
                <th scope="col">{t("Ticket")}</th>
              </tr>
            </thead>
            <tbody>
              {WEEKLY_LOTTERIES.map((lottery) => (
                <tr key={lottery.code} className={lottery.day === weekday && !todayLottery.isBumper ? "is-today" : undefined}>
                  <th scope="row">{t(lottery.day)}</th>
                  <td>
                    <Link href={lotteryPath(lottery.code)}>{t(lottery.name)}</Link>
                  </td>
                  <td>{lottery.code}</td>
                  <td>{lottery.ticketPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          <Link href="/schedule">{t("See the full weekly timetable")}</Link>
        </p>
      </Block>

      <Block id="season-heading" heading={t("Kerala Bumper Season at a Glance")}>
        <p>
          {t(
            "Six times a year a festival or season brings a bumper draw: a far bigger top prize, a dearer ticket and its own BR series number. On a bumper's draw day the bumper takes the place of that day's weekly lottery and is usually drawn at 2 PM.",
          )}
        </p>
        <ul className="season-list">
          {BUMPER_SEASON.map(({ name: bumper, when, why, latest }) => (
            <li key={bumper}>
              <strong>{t(bumper)}</strong>
              <span>{t("{when}, for {why}.", { when: t(when), why: t(why) })}</span>
              <span className="season-latest">{t(latest)}</span>
            </li>
          ))}
        </ul>
        <p className="legal-note">
          {t("Dates, prizes and prices change with every edition and draws are sometimes moved. The department's notice for your bumper is what counts.")}{" "}
          <Link href="/bumper">{t("Bumper dates and results")}</Link>
        </p>
      </Block>

      <Block id="claim-heading" heading={t("Claiming a Kerala Lottery Prize Step by Step")}>
        <ol>
          <li>{t("Check the number against the official result or the Gazette, not only against a website.")}</li>
          <li>{t("Sign the back of the ticket and keep a photocopy of both sides.")}</li>
          <li>{t("Smaller prizes: take the ticket to an authorised lottery agent or shop in Kerala.")}</li>
          <li>
            {t(
              "Larger prizes: hand in the original ticket with the claim form, identity proof (such as Aadhaar and PAN) and bank details, at a bank or at the Directorate of Kerala State Lotteries.",
            )}
          </li>
          <li>{t("Do it within the claim period, usually 30 days from the draw. Late claims are normally refused.")}</li>
        </ol>
        <p>{t("Expect the agent's commission and income tax (TDS) to be deducted before payment. Rules can change, so confirm the current ones with the department.")}</p>
      </Block>

      <Block id="online-heading" heading={t("Beware of Online Ticket Offers")}>
        <p>
          {t(
            "There is no official way to buy a Kerala lottery ticket online, and we do not sell tickets either. Real tickets come only from licensed agents and sellers in Kerala. Messages that promise a \"guaranteed\" number, sell tickets through an app, or ask for a fee before a prize is paid are not from the department. Never send OTPs, bank details or photos of a winning ticket to such contacts.",
          )}
        </p>
      </Block>

      <Block id="since-heading" heading={t("Where It All Began: Kerala State Lotteries Since 1967")}>
        <p>
          {t(
            "Kerala was the first Indian state to run its own lottery department. It was set up on 1 September 1967, and the first ticket went on sale on 1 November 1967, Kerala Piravi day. The idea came from P. K. Kunju Sahib, Finance Minister in the E. M. S. Namboodiripad government, who wanted non-tax income for the state and steady work for small sellers. That first ticket cost ₹1 and offered a ₹50,000 first prize; P. K. Seydu Mohammed was the first director.",
          )}
        </p>
        <p>
          {t(
            "Today the Directorate of State Lotteries in Thiruvananthapuram runs the draws under the Taxes Department and the Kerala Paper Lotteries (Regulation) Rules, 2005: seven weekly lotteries and six bumpers a year, all drawn in public at Gorky Bhavan. The net proceeds of Karunya and Karunya Plus go to the Karunya Benevolent Fund, which helps patients pay for treatment such as dialysis and cancer care.",
          )}
        </p>
      </Block>

      <Block id="fair-heading" heading={t("Fair Draws, Random Numbers")}>
        <p>
          {t(
            "Draws are supervised by officials and open to the public, and every result is published in the Kerala Government Gazette. Because each result number comes from a random draw, no app, \"lucky number\" chart or prediction can raise your chances. Play only with money you can afford to lose; tickets are for adults only.",
          )}
        </p>
      </Block>

      {archive.length > 0 ? (
        <Block id="days-heading" heading={t("Recent Days at a Glance")}>
          <p>{t("Missed a day? These are the latest results before today, each with its own full page.")}</p>
          <ul>
            {archive.map((draw) => (
              <li key={`${draw.lottery_code}-${draw.draw_date}`}>
                <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                  {t("{weekday} {date}: {lottery} {code}", {
                    weekday: formatWeekday(draw.draw_date),
                    date: formatNumericDate(draw.draw_date).replace(/\./g, "-"),
                    lottery: t(getDrawTitle(draw)),
                    code: draw.draw_code,
                  })}
                  {hasFirstPrize(draw) ? ` – ${draw.first.ticket}` : ""}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/results">{t("Every earlier day")}</Link>
          </p>
        </Block>
      ) : null}

      <Block id="us-heading" heading={t("About Today Kerala Lottery Result")}>
        <p>
          {t(
            "Today Kerala Lottery Result is a small independent website built for one moment of the day: the {time} draw. We show what is being drawn, count down to it, and post the result numbers while it runs, then keep each day's result in the archive. Spotted a mistake? Tell us on the",
            { time: formatDrawTime(DRAW_START_MINUTES) },
          )}{" "}
          <Link href="/contact">{t("contact page")}</Link> {t("and we will check it against the official sheet and correct it.")}
        </p>
      </Block>
    </>
  );
};

/** The closing note of the homepage. */
export const TodayDisclaimer = () => (
  <Block id="note-heading" heading={t("Please Note")}>
    <p className="legal-note">
      {t(
        "todaykeralalotteryresult.online is a private information website. It is not run by, endorsed by or linked to the Government of Kerala or the Kerala State Lotteries Department. We do not sell tickets, collect money for any lottery or run any game. Here \"jackpot\" means only the first prize of a Kerala State Lottery draw. Result numbers are published for information and, although we take care, mistakes can happen: always check your ticket against the official Kerala Government Gazette or the department's result before you claim. Lotteries are for adults only and may be restricted where you live, so follow your local law and keep your spending within what you can afford.",
      )}
    </p>
  </Block>
);

export default TodayGuide;
