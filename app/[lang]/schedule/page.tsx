import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScheduleTable from "@/components/ScheduleTable";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { getUpcomingBumpers } from "@/lib/schedule";
import { pageMetadata, site } from "@/lib/site";
import { formatWeekday as englishWeekday, getISTDate } from "@/lib/time";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: t("Kerala lottery draw schedule: which lottery on which day"),
    description: t(
      "The weekly Kerala lottery timetable: which lottery is drawn each day at 3 PM, its first prize and ticket price, plus the six bumper lotteries.",
    ),
    path: "/schedule",
  });
};

const SchedulePage = async ({ params }: PageProps) => {
  await initLocale(params);
  const today = getISTDate();
  const announced = Object.fromEntries((await getUpcomingBumpers(today)).map(({ lottery, date }) => [lottery.code, date]));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.schedule), path: "/schedule" }]} />
      <header className="page-head">
        <h1>{t("Kerala lottery draw schedule")}</h1>
        <p className="lead">{t("One lottery is drawn each day of the week. Today's row is highlighted.")}</p>
      </header>
      {/* The table compares against the catalog's English day names, so today is passed in English. */}
      <ScheduleTable today={englishWeekday(today)} withBumpers announced={announced} />
      <section className="prose">
        <h2>{t("When a draw moves")}</h2>
        <p>
          {t(
            "A draw can be postponed for a public holiday or a hartal. The Directorate announces the new date, and the result is published here on the day the draw is actually held. On a bumper day the bumper is drawn at 2:00 PM in place of that day's weekly lottery. Bumper dates change from year to year, so the months above are a guide until the date is announced.",
          )}
        </p>
      </section>
    </div>
  );
};

export default SchedulePage;
