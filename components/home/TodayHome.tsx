import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import TicketForm from "@/components/TicketForm";
import WeekStrip from "@/components/WeekStrip";
import type { HomeData } from "@/lib/home";
import { t } from "@/lib/i18n/t";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/i18n/format";
import { AboutBlock, DrawLine, HomeFaq, NoResults, TodayStatus, PreviousResult } from "./blocks";

/** Today site: a seven-day strip on top, today's status, then the result as a running timeline. */
const TodayHome = ({ data }: { data: HomeData }) => (
  <div className="wrap stack">
    <WeekStrip today={data.today} selected={data.today} />
    <header className="page-head">
      <h1>{t(site.home.heading)}</h1>
      <p className="lead">{t(site.home.lead)}</p>
    </header>
    <TodayStatus data={data} />
    <NextBumper bumper={data.nextBumper} />
    {data.featured ? (
      <section className="panel" aria-labelledby="result-heading">
        <h2 id="result-heading">
          {data.todayDraw ? t("Today's numbers") : t("Latest result: {date}", { date: formatDate(data.featured.draw_date) })}
        </h2>
        <DrawLine draw={data.featured} />
        <FirstPrize draw={data.featured} />
        <PrizeTiers draw={data.featured} />
      </section>
    ) : (
      <NoResults data={data} />
    )}
    <section className="panel" aria-labelledby="check-heading">
      <h2 id="check-heading">{t("Check a ticket")}</h2>
      <TicketForm />
    </section>
    <section aria-labelledby="recent-heading">
      <h2 id="recent-heading">{t("The last few days")}</h2>
      <ResultList draws={data.recent.slice(0, 7)} />
    </section>
    <PreviousResult data={data} />
    <AboutBlock />
    <HomeFaq />
  </div>
);

export default TodayHome;
