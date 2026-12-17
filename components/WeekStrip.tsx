import Link from "next/link";
import { getWeeklyLotteryForDate } from "@/lib/lotteries";
import { lotteryPath } from "@/lib/site";
import { addDays, formatShortDate, formatWeekday } from "@/lib/time";

/** The last seven days as a strip. Today links home, earlier days open that day's draw. */
const WeekStrip = ({ today, selected }: { today: string; selected: string }) => {
  const days = Array.from({ length: 7 }, (_, index) => addDays(today, index - 6));
  return (
    <nav className="week-strip" aria-label="Results by day">
      <ol>
        {days.map((date) => {
          const lottery = getWeeklyLotteryForDate(date);
          return (
            <li key={date}>
              <Link
                href={date === today ? "/" : lotteryPath(lottery.code, date)}
                aria-current={date === selected ? "date" : undefined}
              >
                <span className="ws-day">{date === today ? "Today" : formatWeekday(date).slice(0, 3)}</span>
                <span className="ws-date">{formatShortDate(date)}</span>
                <span className="ws-name">{lottery.name}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default WeekStrip;
