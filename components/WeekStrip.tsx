import Link from "./Link";
import { formatShortDate, formatShortWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { getDayDraws } from "@/lib/schedule";
import { lotteryPath } from "@/lib/site";
import { addDays } from "@/lib/time";

/**
 * The last seven days as a strip. Today links home, earlier days open that day's draw
 * (the bumper on a bumper day, otherwise the weekday's lottery).
 */
const WeekStrip = async ({ today, selected }: { today: string; selected: string }) => {
  const days = await getDayDraws(Array.from({ length: 7 }, (_, index) => addDays(today, index - 6)));
  return (
    <nav className="week-strip" aria-label={t("Results by day")}>
      <ol>
        {days.map(({ date, lottery }) => (
          <li key={date}>
            <Link
              href={date === today ? "/" : lotteryPath(lottery.code, date)}
              aria-current={date === selected ? "date" : undefined}
            >
              <span className="ws-day">{date === today ? t("Today") : formatShortWeekday(date)}</span>
              <span className="ws-date">{formatShortDate(date)}</span>
              <span className="ws-name">{t(lottery.name)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default WeekStrip;
