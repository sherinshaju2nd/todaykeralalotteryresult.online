/**
 * The homepage's title, description and Event data for today, in the page language. They change
 * with the day and with the state of the draw (before / result out / no draw), so the homepage
 * answers dated searches such as "kerala lottery result 17.12.2026" and "karunya plus KN-654 result".
 */
import { describePostponed } from "@/components/StatusBadge";
import { hasFirstPrize } from "./draws";
import type { HomeData } from "./home";
import { formatDate } from "./i18n/format";
import { t } from "./i18n/t";
import { getExpectedDrawCode } from "./schedule";
import { SITE_URL, absoluteUrl, lotteryPath, site } from "./site";
import { drawStartIso, formatDrawTime, formatNumericDate } from "./time";

export interface HomeSeo {
  title: string;
  description: string;
  /** schema.org Event for today's draw, or null when there is no draw today. */
  event: Record<string, unknown> | null;
}

export const getHomeSeo = async (data: HomeData): Promise<HomeSeo> => {
  const { today, todayLottery, todayDraw, postponed, startMinutes } = data;
  const numeric = formatNumericDate(today);
  const phrase = t(site.seo.homePhrase);
  const about = t(site.seo.homeDescription);

  if (postponed) {
    return {
      title: `${phrase} ${numeric} – ${t("No Draw Today")}`,
      description: `${describePostponed(postponed, todayLottery.name)} ${about}`,
      event: null,
    };
  }

  const code = todayDraw?.draw_code ?? (await getExpectedDrawCode(todayLottery));
  const name = `${t(todayLottery.name)} ${code}`.trim();
  const ticket = todayDraw && hasFirstPrize(todayDraw) ? todayDraw.first.ticket : undefined;
  const values = { name, date: formatDate(today), numeric, time: formatDrawTime(startMinutes), ticket };

  return {
    title: ticket ? `${phrase} ${numeric}: ${name} – ${ticket}` : `${phrase} ${numeric}: ${name} ${t("Live")}`,
    description: ticket
      ? `${t("{name} result today, {date} ({numeric}): first prize {ticket}.", values)} ${about}`
      : `${t("{name} is drawn today, {date} ({numeric}) at {time}.", values)} ${about}`,
    event: {
      "@type": "Event",
      name: t("{name} lottery draw", values),
      description: t("{lottery} draw of {date}, first prize {jackpot}.", {
        lottery: todayLottery.name,
        date: values.date,
        jackpot: todayLottery.jackpot,
      }),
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
