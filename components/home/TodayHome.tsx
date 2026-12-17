import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import TicketForm from "@/components/TicketForm";
import WeekStrip from "@/components/WeekStrip";
import type { HomeData } from "@/lib/home";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/time";
import { AboutBlock, DrawLine, HomeFaq, NoResults, TodayStatus, PreviousResult } from "./blocks";

/** Today site: a seven-day strip on top, today's status, then the result as a running timeline. */
const TodayHome = ({ data }: { data: HomeData }) => (
  <div className="wrap stack">
    <WeekStrip today={data.today} selected={data.today} />
    <header className="page-head">
      <h1>{site.home.heading}</h1>
      <p className="lead">{site.home.lead}</p>
    </header>
    <TodayStatus data={data} />
    <NextBumper bumper={data.nextBumper} />
    {data.featured ? (
      <section className="panel" aria-labelledby="result-heading">
        <h2 id="result-heading">
          {data.todayDraw ? "Today's numbers" : `Latest result: ${formatDate(data.featured.draw_date)}`}
        </h2>
        <DrawLine draw={data.featured} />
        <FirstPrize draw={data.featured} />
        <PrizeTiers draw={data.featured} />
      </section>
    ) : (
      <NoResults data={data} />
    )}
    <section className="panel" aria-labelledby="check-heading">
      <h2 id="check-heading">Check a ticket</h2>
      <TicketForm />
    </section>
    <section aria-labelledby="recent-heading">
      <h2 id="recent-heading">The last few days</h2>
      <ResultList draws={data.recent.slice(0, 7)} />
    </section>
    <PreviousResult data={data} />
    <AboutBlock />
    <HomeFaq />
  </div>
);

export default TodayHome;
