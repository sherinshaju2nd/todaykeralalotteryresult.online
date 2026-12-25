import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import WeekStrip from "@/components/WeekStrip";
import ScreenTabs from "@/components/ScreenTabs";
import type { HomeData } from "@/lib/home";
import { formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { addDays, formatDrawTime, formatNumericDate } from "@/lib/time";
import { DrawLine, FullResultLink, HomeFaq, NoResults, TodayDrawCard, TodayStatus } from "./blocks";
import TodayGuide, { TodayDisclaimer, TodayIntro } from "./TodayGuide";
import { screenTab } from "@/lib/screenTabs";

/**
 * "Today Kerala Lottery Result 19-12-2026 (Saturday): Karunya KR-780 Result Number, 3 PM Live".
 * The date and draw number never break at their hyphen.
 */
const TodayHeading = ({ data: { today, todayLottery, todayCode, startMinutes } }: { data: HomeData }) => (
  <h1>
    {t("Today Kerala Lottery Result")} <span className="nowrap">{formatNumericDate(today).replace(/\./g, "-")}</span> (
    {formatWeekday(today)}): {t(todayLottery.name)} <span className="nowrap">{todayCode}</span>{" "}
    {t("Result Number, {time} Live", { time: formatDrawTime(startMinutes).replace(":00", "") })}
  </h1>
);

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("result", t("Result")),
  screenTab("draw", t("Draw day"), ["numbers-heading", "timeline-heading", "glance-heading", "sheet-heading", "watch-heading", "tiers-explained-heading"], [".intro-today"]),
  screenTab("recent", t("Recent"), ["recent-heading", "days-heading"]),
  screenTab("guide", t("Guide"), ["winner-heading", "week-heading", "season-heading", "claim-heading", "online-heading", "since-heading", "fair-heading", "us-heading", "faq-heading", "note-heading"]),
];

/**
 * Today site: the seven-day strip, then the live board for today's draw. Before today's first
 * prize is out the board counts down (or says the draw is on) and the last result sits under it,
 * clearly labelled, with all its prizes; once today's numbers arrive they take that place.
 */
const TodayHome = ({ data }: { data: HomeData }) => {
  const { today, todayDraw } = data;
  // Before the start time the last result is "featured"; from the start time it is "previous".
  const last = todayDraw ? null : (data.featured ?? data.previous);
  const isYesterday = last?.draw_date === addDays(today, -1);
  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack">
      <WeekStrip today={today} selected={today} />
      <header className="page-head">
        <TodayHeading data={data} />
      </header>

      {todayDraw ? (
        <section className="panel today-result" aria-labelledby="result-heading">
          <h2 id="result-heading">{t("Today's result numbers")}</h2>
          <TodayStatus data={data} />
          <DrawLine draw={todayDraw} />
          <FirstPrize draw={todayDraw} />
          <PrizeTiers draw={todayDraw} />
        </section>
      ) : (
        <>
          <TodayDrawCard data={data} />
          {last ? (
            <section className="panel earlier-result" aria-labelledby="result-heading">
              <p className="earlier-tag">{t(isYesterday ? "Yesterday" : "Most recent draw")}</p>
              <h2 id="result-heading">{t(isYesterday ? "Yesterday's Kerala lottery result" : "Last Kerala lottery result")}</h2>
              <DrawLine draw={last} />
              <FirstPrize draw={last} />
              <PrizeTiers draw={last} />
              <p>
                <FullResultLink draw={last} label="All numbers of this draw" />
              </p>
            </section>
          ) : data.awaiting ? null : (
            <NoResults data={data} />
          )}
        </>
      )}

      <NextBumper bumper={data.nextBumper} />
      <TodayIntro data={data} />
      <TodayGuide data={data} />
      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading">{t("The last few days")}</h2>
        <ResultList draws={data.recent.slice(0, 7)} />
      </section>
      <HomeFaq data={data} />
      <TodayDisclaimer />
    </div>
    </ScreenTabs>
  );
};

export default TodayHome;
