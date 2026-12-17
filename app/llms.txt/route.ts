import { ALL_LOTTERIES } from "@/lib/lotteries";
import { absoluteUrl, lotteryPath, site } from "@/lib/site";

export const revalidate = 86400;

/** llms.txt: a short, plain description of the site for AI assistants and answer engines. */
export const GET = (): Response => {
  const lines = [
    `# ${site.name}`,
    "",
    `> ${site.tagline}. Independent Kerala State lottery results website. Not affiliated with the Government of Kerala or the Directorate of Kerala State Lotteries. Does not sell tickets or predict numbers.`,
    "",
    "## Key facts",
    "- Kerala State lotteries hold one draw a day: weekly lotteries at 3:00 PM IST, bumper lotteries at 2:00 PM IST, at Gorky Bhavan, Thiruvananthapuram.",
    "- Weekly lotteries: Samrudhi (Sunday), Bhagyathara (Monday), Sthree Sakthi (Tuesday), Dhanalekshmi (Wednesday), Karunya Plus (Thursday), Suvarna Keralam (Friday), Karunya (Saturday).",
    "- The Kerala Government Gazette is the final authority for every result.",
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
    ...ALL_LOTTERIES.map(({ code, name, day, jackpot }) => `- [${name}](${absoluteUrl(lotteryPath(code))}): ${day}, first prize ${jackpot}`),
    "",
    "## Draw pages",
    `Each draw has one page at ${absoluteUrl(lotteryPath("KR"))}/YYYY-MM-DD with the first prize ticket and all prize tiers.`,
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
