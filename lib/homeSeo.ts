/**
 * The homepage's title, description and Event data for today. They change with the day and with
 * the state of the draw (before / result out / no draw), so the homepage answers dated searches
 * such as "kerala lottery result 17.12.2026" and "karunya plus KN-654 result".
 */
import { describePostponed } from "@/components/StatusBadge";
import { hasFirstPrize } from "./draws";
import type { HomeData } from "./home";
import { getExpectedDrawCode } from "./schedule";
import { SITE_URL, absoluteUrl, lotteryPath, site } from "./site";
import { drawStartIso, formatDate, formatDrawTime, formatNumericDate } from "./time";

export interface HomeSeo {
  title: string;
  description: string;
  /** schema.org Event for today's draw, or null when there is no draw today. */
  event: Record<string, unknown> | null;
}

export const getHomeSeo = async (data: HomeData): Promise<HomeSeo> => {
  const { today, todayLottery, todayDraw, postponed, startMinutes } = data;
  const numeric = formatNumericDate(today);
  const date = formatDate(today);
  const phrase = site.seo.homePhrase;

  if (postponed) {
    return {
      title: `${phrase} ${numeric} – No Draw Today`,
      description: `${describePostponed(postponed, todayLottery.name)} ${site.seo.homeDescription}`,
      event: null,
    };
  }

  const code = todayDraw?.draw_code ?? (await getExpectedDrawCode(todayLottery));
  const name = `${todayLottery.name} ${code}`.trim();
  const ticket = todayDraw && hasFirstPrize(todayDraw) ? todayDraw.first.ticket : undefined;
  const time = formatDrawTime(startMinutes);

  return {
    title: ticket ? `${phrase} ${numeric}: ${name} – ${ticket}` : `${phrase} ${numeric}: ${name} Live`,
    description: ticket
      ? `${name} result today, ${date} (${numeric}): first prize ${ticket}. ${site.seo.homeDescription}`
      : `${name} is drawn today, ${date} (${numeric}) at ${time}. ${site.seo.homeDescription}`,
    event: {
      "@type": "Event",
      name: `${name} lottery draw`,
      description: `${todayLottery.name} draw of ${date}, first prize ${todayLottery.jackpot}.`,
      startDate: drawStartIso(today, startMinutes),
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      url: absoluteUrl(lotteryPath(todayLottery.code, today)),
      image: absoluteUrl("/opengraph-image.jpg"),
      location: {
        "@type": "Place",
        name: "Gorky Bhavan",
        address: {
          "@type": "PostalAddress",
          streetAddress: "Near Bakery Junction",
          addressLocality: "Thiruvananthapuram",
          addressRegion: "Kerala",
          addressCountry: "IN",
        },
      },
      organizer: { "@type": "GovernmentOrganization", name: "Directorate of Kerala State Lotteries" },
      isPartOf: { "@id": `${SITE_URL}/#website` },
    },
  };
};
