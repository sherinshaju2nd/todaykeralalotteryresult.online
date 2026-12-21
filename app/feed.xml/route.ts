import { getDrawTitle, getRecentSummaries, hasFirstPrize } from "@/lib/draws";
import { WEBSUB_HUB } from "@/lib/indexNow";
import { SITE_URL, absoluteUrl, lotteryPath, site } from "@/lib/site";
import { drawStartIso, formatDate, DRAW_START_MINUTES } from "@/lib/time";

export const revalidate = 86400;

const escapeXml = (value: string): string =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** RSS feed of the latest results, so feed readers and search engines pick up new draws quickly. */
export const GET = async (): Promise<Response> => {
  const draws = (await getRecentSummaries(20)).filter(hasFirstPrize);
  const items = draws
    .map((draw) => {
      const url = absoluteUrl(lotteryPath(draw.lottery_code, draw.draw_date));
      const name = `${getDrawTitle(draw)} ${draw.draw_code}`;
      const title = `${name} result ${formatDate(draw.draw_date)}: 1st prize ${draw.first.ticket}`;
      return [
        "    <item>",
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${new Date(drawStartIso(draw.draw_date, DRAW_START_MINUTES)).toUTCString()}</pubDate>`,
        `      <description>${escapeXml(`${name} Kerala lottery result for ${formatDate(draw.draw_date)}. First prize ticket: ${draw.first.ticket}.`)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(site.name)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(site.seo.homeDescription)}</description>
    <language>en-IN</language>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <atom:link href="${WEBSUB_HUB}" rel="hub" />
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
