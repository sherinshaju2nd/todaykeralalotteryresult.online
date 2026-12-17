import Link from "next/link";
import Countdown from "@/components/Countdown";
import Faq from "@/components/Faq";
import { getDrawTitle, type Draw } from "@/lib/draws";
import type { HomeData } from "@/lib/home";
import { lotteryPath, site } from "@/lib/site";
import { DRAW_TIME_LABEL, formatDate, formatWeekday } from "@/lib/time";

/** "Karunya Plus KN-123, Thursday 17 December 2026". */
export const DrawLine = ({ draw }: { draw: Draw }) => (
  <p className="draw-line">
    <Link href={lotteryPath(draw.lottery_code)}>{getDrawTitle(draw)}</Link> <span>{draw.draw_code}</span>
    <time dateTime={draw.draw_date}>
      {formatWeekday(draw.draw_date)}, {formatDate(draw.draw_date)}
    </time>
  </p>
);

/** What is being drawn today and how long until it starts. Hidden once today's result is in. */
export const TodayStatus = ({ data }: { data: HomeData }) => {
  if (data.todayDraw) {
    return (
      <p className="status is-in">
        {data.complete ? "Today's result is complete." : "Today's draw is being announced. Numbers are added every minute."}
      </p>
    );
  }
  return (
    <div className="status">
      <p className="status-text">
        Today, {formatWeekday(data.today)}: <Link href={lotteryPath(data.todayLottery.code)}>{data.todayLottery.name}</Link>{" "}
        is drawn at {DRAW_TIME_LABEL}.
      </p>
      <Countdown />
    </div>
  );
};

export const AboutBlock = () => (
  <section className="prose" aria-labelledby="about-heading">
    <h2 id="about-heading">{site.home.aboutHeading}</h2>
    {site.home.aboutParagraphs.map((paragraph) => (
      <p key={paragraph.slice(0, 32)}>{paragraph}</p>
    ))}
  </section>
);

export const HomeFaq = () => <Faq heading={site.home.faqHeading} items={site.home.faq} />;

export const FullResultLink = ({ draw, label = "Open the full result" }: { draw: Draw; label?: string }) => (
  <Link className="btn btn-quiet" href={lotteryPath(draw.lottery_code, draw.draw_date)}>
    {label}
  </Link>
);

export const NoResults = () => (
  <p className="empty">Results could not be loaded right now. Please reload the page in a moment.</p>
);
