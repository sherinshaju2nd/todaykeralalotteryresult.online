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
    homeTitle: "Today Kerala Lottery Result 3 PM Live – Result Number",
    homePhrase: "Today Kerala Lottery Result",
    homeDescription:
      "Today Kerala lottery result, live from 3 PM: result numbers as they are announced, the countdown to today's draw, and yesterday's result.",
    titleSuffix: "Today Kerala Lottery Result",
    keywords: ["today kerala lottery result","today kerala lottery result 3 pm","today kerala lottery result live","today kerala lottery result number","kerala lottery result today","kerala lottery result yesterday","kerala lottery result chart"],
    lotteryTitle: "{lottery} Lottery Result Today – Live 3 PM",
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
    faqHeading: "Today's draw",
    faq: [
      {
        q: "What time is the Kerala lottery result today?",
        a: "The draw starts at 3:00 PM Indian time every day. Bumper draws usually start at 2:00 PM. The full result is typically available by 4:30 PM.",
      },
      {
        q: "Which Kerala lottery is drawn today?",
        a: "It depends on the weekday: Samrudhi on Sunday, Bhagyathara on Monday, Sthree Sakthi on Tuesday, Dhanalekshmi on Wednesday, Karunya Plus on Thursday, Suvarna Keralam on Friday and Karunya on Saturday.",
      },
      {
        q: "Why is today's result not showing yet?",
        a: "Before 3 PM there is nothing to publish. After that, numbers appear tier by tier. If a draw is postponed, usually for a public holiday, the result appears on the new date.",
      },
      {
        q: "Where can I see yesterday's Kerala lottery result?",
        a: "Tap the previous day in the date strip at the top of the page, or open the result archive for any earlier date.",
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
