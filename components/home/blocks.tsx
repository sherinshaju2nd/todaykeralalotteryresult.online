import Countdown from "@/components/Countdown";
import { FirstPrize } from "@/components/DrawResult";
import Faq from "@/components/Faq";
import Link from "@/components/Link";
import StatusBadge, { describePostponed, postponedLabel } from "@/components/StatusBadge";
import { getDrawTitle, type Draw } from "@/lib/draws";
import type { HomeData } from "@/lib/home";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { lotteryPath, site } from "@/lib/site";
import { formatDrawTime } from "@/lib/time";
import type { FaqItem } from "@/sites/config";

/** "Karunya Plus KN-123, Thursday 17 December 2026". */
export const DrawLine = ({ draw }: { draw: Draw }) => (
  <p className="draw-line">
    <Link href={lotteryPath(draw.lottery_code)}>{t(getDrawTitle(draw))}</Link> <span>{draw.draw_code}</span>
    <time dateTime={draw.draw_date}>
      {formatWeekday(draw.draw_date)}, {formatDate(draw.draw_date)}
    </time>
  </p>
);

/**
 * Today's draw at a glance: a holiday or postponed notice, the live / complete status once the
 * draw has started, or the lottery name with a countdown before it. On a bumper day the bumper
 * is today's draw (2 PM) and takes the place of the weekly lottery.
 */
export const TodayStatus = ({ data }: { data: HomeData }) => {
  const { today, todayLottery, todayDraw, postponed, status, complete, isBumperDay, startMinutes, awaiting } = data;
  const lottery = todayLottery.name;
  const todayPath = lotteryPath(todayLottery.code, today);

  if (postponed && !todayDraw) {
    return (
      <div className="status is-postponed">
        <div className="status-body">
          <StatusBadge kind="postponed" label={postponedLabel(postponed)} />
          <p className="status-text">{describePostponed(postponed, lottery)}</p>
        </div>
      </div>
    );
  }

  if (todayDraw || status) {
    const finished = status === "completed" || (status !== "live" && complete);
    return (
      <div className="status is-in">
        <div className="status-body">
          <StatusBadge kind={finished ? "completed" : "live"} />
          <p className="status-text">
            {finished
              ? t("Today's {lottery} result is complete.", { lottery })
              : t("Today's {lottery} draw is being announced. New numbers appear here within seconds.", { lottery })}
          </p>
          <Link className="status-link" href={todayPath}>
            {finished
              ? t("See the complete {lottery} result", { lottery })
              : t("Follow the {lottery} draw live", { lottery })}
          </Link>
        </div>
      </div>
    );
  }

  // The draw has started but no number is out yet: the "awaiting" block already says so.
  if (awaiting) {
    return (
      <div className="status is-in">
        <div className="status-body">
          <Link className="status-link" href={todayPath}>
            {t("Follow the {lottery} draw on today's page", { lottery })}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="status">
      <div className="status-body">
        <p className="status-text">
          {t("Today, {weekday}: {lottery} is drawn at {time}.", {
            weekday: formatWeekday(today),
            lottery,
            time: formatDrawTime(startMinutes),
          })}
        </p>
        <Link className="status-link" href={todayPath}>
          {t("Today's {lottery} draw: timer, prize structure and result", { lottery })}
        </Link>
        {isBumperDay ? (
          <p className="status-extra">
            {t("Bumper day: first prize {jackpot}. The weekly lottery is not drawn today.", { jackpot: todayLottery.jackpot })}
          </p>
        ) : null}
      </div>
      <Countdown startMinutes={startMinutes} />
    </div>
  );
};

export const AboutBlock = () => (
  <section className="prose" aria-labelledby="about-heading">
    <h2 id="about-heading">{t(site.home.aboutHeading)}</h2>
    {site.home.aboutParagraphs.map((paragraph) => (
      <p key={paragraph.slice(0, 32)}>{t(paragraph)}</p>
    ))}
  </section>
);

/** The site's own homepage questions, in the page language (also used for the FAQ structured data). */
export const getHomeFaq = (): FaqItem[] => site.home.faq.map(({ q, a }) => ({ q: t(q), a: t(a) }));

export const HomeFaq = () => <Faq heading={t(site.home.faqHeading)} items={getHomeFaq()} />;

/** `label` is English source text. */
export const FullResultLink = ({ draw, label = "Open the full result" }: { draw: Draw; label?: string }) => (
  <Link className="btn btn-quiet" href={lotteryPath(draw.lottery_code, draw.draw_date)}>
    {t(label)}
  </Link>
);

/**
 * Shown where the featured result goes when there is none: while today's draw is being awaited
 * it says so (the page is about today from the start time on); otherwise results failed to load.
 */
export const NoResults = ({ data }: { data: HomeData }) =>
  data.awaiting ? (
    <div className="awaiting">
      <StatusBadge kind="live" label={data.phase === "live" ? "Draw in progress" : "Result awaited"} />
      <p className="awaiting-title">
        {t(data.todayLottery.name)}, {formatDate(data.today)}
      </p>
      <p>
        {t(
          "Today's {lottery} draw started at {time}. The first prize number appears here as soon as it is announced, and this page updates by itself.",
          { lottery: data.todayLottery.name, time: formatDrawTime(data.startMinutes) },
        )}
      </p>
    </div>
  ) : (
    <p className="empty">{t("Results could not be loaded right now. Please reload the page in a moment.")}</p>
  );

/** The latest earlier result, moved to the lower part of the page while today's draw is awaited. */
export const PreviousResult = ({ data }: { data: HomeData }) =>
  data.previous ? (
    <section className="panel" aria-labelledby="previous-heading">
      <h2 id="previous-heading">{t("Previous result")}</h2>
      <DrawLine draw={data.previous} />
      <FirstPrize draw={data.previous} />
      <p className="previous-links">
        <FullResultLink draw={data.previous} />{" "}
        <Link className="btn btn-quiet" href="/yesterday">
          {t("Yesterday's result page")}
        </Link>
      </p>
    </section>
  ) : null;
