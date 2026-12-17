import Breadcrumbs from "@/components/Breadcrumbs";
import ScheduleTable from "@/components/ScheduleTable";
import { pageMetadata, site } from "@/lib/site";
import { formatWeekday, getISTDate } from "@/lib/time";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Kerala lottery draw schedule: which lottery on which day",
  description:
    "The weekly Kerala lottery timetable: which lottery is drawn each day at 3 PM, its first prize and ticket price, plus the six bumper lotteries.",
  path: "/schedule",
});

const SchedulePage = () => (
  <div className="wrap stack">
    <Breadcrumbs items={[{ label: site.nav.schedule, path: "/schedule" }]} />
    <header className="page-head">
      <h1>Kerala lottery draw schedule</h1>
      <p className="lead">One lottery is drawn each day of the week. Today's row is highlighted.</p>
    </header>
    <ScheduleTable today={formatWeekday(getISTDate())} withBumpers />
    <section className="prose">
      <h2>When a draw moves</h2>
      <p>
        A draw can be postponed for a public holiday or a hartal. The Directorate announces the new date, and the
        result is published here on the day the draw is actually held. Bumper dates change from year to year, so the
        months above are a guide.
      </p>
    </section>
  </div>
);

export default SchedulePage;
