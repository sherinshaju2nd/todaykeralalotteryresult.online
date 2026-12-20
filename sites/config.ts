/** Name, look, URL pattern, search focus and wording of todaykeralalotteryresult.online. */

export type SiteId = "today";

export interface FaqItem {
  q: string;
  a: string;
}

export interface SiteConfig {
  id: SiteId;
  domain: string;
  name: string;
  shortName: string;
  tagline: string;
  /** Added to lottery slugs so every site has its own URL pattern (/karunya-jackpot-result …). */
  slugSuffix: string;
  colors: { brand: string; brandDark: string; accent: string; paper: string; ink: string };
  /** Which optional page furniture this site uses. */
  layout: {
    /** Prize tiers as number blocks, or as one ruled table. */
    tiers: "blocks" | "table";
    /** Seven-day strip above draw pages. */
    weekStrip: boolean;
    /** Standing list of lotteries beside the page. */
    sidebar: boolean;
    /** Fixed navigation bar at the bottom on phones. */
    bottomNav: boolean;
    /** "Not the official site" line above the header. */
    notice: boolean;
  };
  /** Letters drawn inside the icon. */
  monogram: string;
  seo: {
    homeTitle: string;
    /** Opens the daily homepage title: "<phrase> 17.12.2026: Karunya Plus KN-654 Live". */
    homePhrase: string;
    homeDescription: string;
    /**
     * Daily homepage title and description. Take "{phrase}" (homePhrase), "{dashed}" (19-12-2026),
     * "{numeric}" (19.12.2026), "{weekday}", "{date}" (19 December 2026), "{name}" (Karunya
     * KR-780) and "{time}" (3:00 PM).
     */
    homeTitleTemplate: string;
    homeDescriptionTemplate: string;
    titleSuffix: string;
    keywords: string[];
    /** "{lottery}", "{code}", "{date}" and "{numeric}" (16.12.2026) are replaced. */
    lotteryTitle: string;
    lotteryDescription: string;
    drawTitle: string;
    drawDescription: string;
    /** Before the draw. Also takes "{weekday}", "{time}" and "{jackpot}". */
    upcomingTitle: string;
    upcomingDescription: string;
    upcomingLead: string;
    /** Takes "{date}", "{numeric}" (16.12.2026) and "{weekday}". */
    yesterdayTitle: string;
    yesterdayDescription: string;
    /** Takes "{month}". */
    chartTitle: string;
    chartDescription: string;
    /** Takes "{year}". */
    bumperTitle: string;
    bumperDescription: string;
  };
  home: {
    heading: string;
    lead: string;
    aboutHeading: string;
    aboutParagraphs: string[];
    faqHeading: string;
    faq: FaqItem[];
  };
  about: string[];
  nav: { results: string; check: string; schedule: string; lotteries: string };
}

export const site: SiteConfig = {
  id: "today",
  domain: "todaykeralalotteryresult.online",
  name: "Today Kerala Lottery Result",
  shortName: "Today Result",
  tagline: "Today's draw, followed from 3 PM",
  slugSuffix: "-today",
  colors: { brand: "#0C4A5B", brandDark: "#07323E", accent: "#E5484D", paper: "#E6F3F5", ink: "#0E2A33" },
  layout: { tiers: "blocks", weekStrip: true, sidebar: false, bottomNav: false, notice: false },
  monogram: "3",
  seo: {
    homeTitle: "LIVE Today Kerala Lottery Result 3 PM – Result Number",
    homePhrase: "Today Kerala Lottery Result",
    homeDescription:
      "Today Kerala lottery result, live from 3 PM: result numbers as they are announced, the countdown to today's draw, and yesterday's result.",
    homeTitleTemplate: "LIVE {phrase} {dashed}: {name}",
    homeDescriptionTemplate:
      "Today Kerala lottery result {numeric} ({weekday}): {name} result number live from {time}, full prize list and yesterday's result.",
    titleSuffix: "Today Kerala Lottery Result",
    keywords: [
      "today kerala lottery result",
      "today kerala lottery live result",
      "today kerala lottery result 3 pm",
      "today kerala lottery result live",
      "today kerala lottery result number",
      "kerala lottery result today",
      "kerala lottery result today live",
      "kerala lottery result today 3pm",
      "kerala lottery result today live 3pm",
      "kerala lottery today",
      "kerala lottery live",
      "kerala lottery result yesterday",
      "kerala lottery result chart",
      "kerala lottery weekly chart",
      "kerala lottery result today pdf",
      "kerala lottery result",
      "kerala lottery",
      "kerala state today lottery result",
      "kerala lottery chart",
      "kerala lottery results chart",
      "kerala result",
      "kerala lottery monthly chart",
      "kl result today",
      "kerala jackpot result today",
      "karunya lottery result today",
      "karunya lottery result",
      "sthree sakthi lottery result today",
      "karunya plus lottery result today",
      "kerala chart",
      "kerala state lottery",
      "kerala lottery ticket today",
      "kerala result today",
      "kl lottery results",
      "suvarna keralam lottery result",
      "bhagyathara lottery result",
      "samrudhi lottery result",
      "kerala bumper lottery result",
      "kerala lottery ticket result",
    ],
    lotteryTitle: "LIVE {lottery} Lottery Result Today – 3 PM",
    lotteryDescription:
      "{lottery} lottery result today: the latest {lottery} draw, its draw day and time, and the results of recent weeks.",
    drawTitle: "{lottery} {code} – Kerala Lottery Result {date}",
    drawDescription:
      "Kerala lottery result {date} ({numeric}): {lottery} {code} winning numbers for all prize tiers, as announced live.",
    upcomingTitle: "{lottery} {code} – Kerala Lottery Result {date}, {time}",
    upcomingDescription:
      "Kerala lottery result for {date}: {lottery} {code} is drawn at {time}, first prize {jackpot}. Countdown now, live numbers on this page during the draw.",
    upcomingLead:
      "{lottery} {code} is drawn on {weekday}, {date}. The draw starts at {time} and the numbers are added to this page while it runs.",
    yesterdayTitle:
      "Kerala Lottery Result Yesterday – {date}",
    yesterdayDescription:
      "Kerala lottery result yesterday, {date} ({numeric}): all winning numbers from the {weekday} draw, with earlier days one tap away.",
    chartTitle:
      "Kerala Lottery Result Chart {month} – All Draws",
    chartDescription:
      "Kerala lottery result chart for {month}: each day's draw and first prize number, newest first.",
    bumperTitle:
      "Kerala Bumper Lottery {year} Date – Next Draw and Results",
    bumperDescription:
      "Kerala bumper lottery {year}: the next draw date and time, ticket price list and bumper result chart.",
  },
  home: {
    heading: "Today Kerala lottery result",
    lead: "One draw a day, at 3 PM. Pick a day in the strip to see its result.",
    aboutHeading: "What happens on a draw day",
    aboutParagraphs: [
      "Ticket sales for the day's lottery close before the draw. At 3:00 PM the draw begins at Gorky Bhavan, near Bakery Junction in Thiruvananthapuram, in front of a panel of judges.",
      "Prizes are drawn from the top down. The first prize comes within minutes, the four-digit lower tiers take longer, and the complete result is normally out by about 4:30 PM.",
      "While the draw is running this page reloads the numbers every minute. Once it is finished, the result stays here and moves to the archive the next day.",
    ],
    faqHeading: "Today Kerala lottery result: common questions",
    // {lottery}, {code}, {weekday}, {date} and {time} are today's draw (see getHomeFaq).
    // "Jackpot" only ever means a draw's first prize, never the name of a lottery.
    faq: [
      {
        q: "Which lottery gives today's Kerala lottery result?",
        a: "Today, {weekday} {date}, the draw is {lottery} {code}. Its result numbers are added to the top of this page from {time}, tier by tier, as they are read out.",
      },
      {
        q: "At what time does the today Kerala lottery result come out?",
        a: "Today's draw starts at {time} Indian time. The first prize number usually follows within a few minutes, and the full list of result numbers is normally complete within about an hour.",
      },
      {
        q: "Can I watch today's draw live?",
        a: "The draw is held in public at Gorky Bhavan, Thiruvananthapuram, and the department sometimes streams it. We do not stream anything ourselves: this page gives you the result numbers in writing while the draw runs.",
      },
      {
        q: "Why does this page say the result is awaited after 3 PM?",
        a: "The draw is running but the first number has not reached us yet. Keep the page open: it checks for new numbers every 20 seconds during the draw and adds them without a reload.",
      },
      {
        q: "How do I know if my ticket won today?",
        a: "For the first, second and third prizes and the consolation prize, both the series letters and all six digits must match. For the lower prizes only the last four digits count, in any series. You can also type your number into the ticket check on this page.",
      },
      {
        q: "How much tax is taken from a Kerala lottery first prize?",
        a: "An agent's commission of 10% comes off first, then income tax of 30% plus surcharge and cess on the rest. A ₹1 crore first prize therefore pays out a little under ₹63 lakh.",
      },
      {
        q: "How long can I wait before claiming a prize?",
        a: "Usually 30 days from the draw date. Check the current rules with the Kerala State Lotteries Department before you submit a ticket.",
      },
      {
        q: "Are Kerala lottery tickets sold online?",
        a: "No. The department sells tickets only through licensed agents and sellers in Kerala. A website or message offering tickets online, or asking for a fee to release a prize, is not official.",
      },
      {
        q: "What happens to the result on a holiday?",
        a: "On some public holidays the draw is postponed. This page then shows a notice instead of a timer, and the postponed draw appears here on its new date.",
      },
      {
        q: "Is todaykeralalotteryresult.online the official result site?",
        a: "No. We are an independent website that copies the published numbers into an easy-to-read page. The official result is the one published by the Kerala State Lotteries Department and the Kerala Government Gazette.",
      },
    ],
  },
  about: [
    "Today Kerala Lottery Result follows the daily draw: what is being drawn today, how long until it starts, and the numbers as they come in.",
    "Earlier days stay one tap away in the date strip, and the archive keeps every published draw.",
    "This is an independent website. It has no connection with the Government of Kerala or the Directorate of Kerala State Lotteries, and it does not sell lottery tickets.",
  ],
  nav: { results: "Earlier days", check: "Check ticket", schedule: "Weekly timetable", lotteries: "Lotteries" },
};
