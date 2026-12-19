import { ALL_LOTTERIES } from "@/lib/lotteries";
import { absoluteUrl, lotteryPath, site } from "@/lib/site";

export const revalidate = 86400;

/** llms.txt: a short, plain description of the site for AI assistants and answer engines. */
export const GET = (): Response => {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.tagline}. An independent website for today's Kerala lottery result, live from 3 PM. It has no link to the Government of Kerala or the Directorate of Kerala State Lotteries, sells no tickets and predicts no numbers.`,
    "",
    "## Key facts",
    "- There is one Kerala State lottery draw each day, held at Gorky Bhavan, Thiruvananthapuram: 3:00 PM IST for weekly lotteries and 2:00 PM IST for bumpers.",
    "- The weekly lottery for each day: Sunday Samrudhi, Monday Bhagyathara, Tuesday Sthree Sakthi, Wednesday Dhanalekshmi, Thursday Karunya Plus, Friday Suvarna Keralam, Saturday Karunya.",
    "- The final authority on any result is the Kerala Government Gazette.",
    "",
    "## Main pages",
    `- [Today's result](${absoluteUrl("/")})`,
    `- [Yesterday's result](${absoluteUrl("/yesterday")})`,
    `- [Result chart by month](${absoluteUrl("/results")})`,
    `- [Bumper lottery dates and results](${absoluteUrl("/bumper")})`,
    `- [Weekly draw schedule](${absoluteUrl("/schedule")})`,
    `- [Ticket number check](${absoluteUrl("/check-ticket")})`,
    `- [Latest results feed (RSS)](${absoluteUrl("/feed.xml")})`,
    "",
    "## Lotteries",
    ...ALL_LOTTERIES.map(({ code, name, day, jackpot }) => `- [${name}](${absoluteUrl(lotteryPath(code))}): ${day} at 3 PM, first prize ${jackpot}`),
    "",
    "## Draw pages",
    `Every draw has its own page at ${absoluteUrl(lotteryPath("KR"))}/YYYY-MM-DD, showing the first prize ticket and every prize tier.`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
