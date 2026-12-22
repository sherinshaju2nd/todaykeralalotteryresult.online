import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import ScheduleTable from "@/components/ScheduleTable";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { getUpcomingBumpers } from "@/lib/schedule";
import { pageMetadata, site } from "@/lib/site";
import { formatWeekday as englishWeekday, getISTDate } from "@/lib/time";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("Kerala lottery weekly timetable: the lottery for each day"),
    description: t(
      "Kerala lottery timetable for the week: the lottery drawn each day at 3 PM, with its first prize and ticket price, and the six bumper lotteries.",
    ),
    path: "/schedule",
  });
};

const SchedulePage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  const today = getISTDate();
  const announced = Object.fromEntries((await getUpcomingBumpers(today)).map(({ lottery, date }) => [lottery.code, date]));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.schedule), path: "/schedule" }]} />
      <header className="page-head">
        <h1>{t("Kerala lottery draw schedule")}</h1>
        <p className="lead">{t("Each day of the week has one lottery draw. The row for today is highlighted.")}</p>
      </header>
      {/* The table compares against the catalog's English day names, so today is passed in English. */}
      <ScheduleTable today={englishWeekday(today)} withBumpers announced={announced} />
      <section className="prose">
        <h2>{t("When a draw moves")}</h2>
        <p>
          {t(
            "A public holiday or a hartal can push a draw back. The Directorate announces the new date, and the result appears here on the day the draw really takes place. On a bumper day, the bumper is drawn at 2:00 PM instead of that day's weekly lottery. Bumper dates move from year to year, so treat the months above as a guide until a date is announced.",
          )}
        </p>
      </section>
    </div>
  );
};

export default SchedulePage;
