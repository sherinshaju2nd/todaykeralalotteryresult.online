import Link from "./Link";
import { formatDate } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { lotteryPath } from "@/lib/site";
import { BUMPER_START_MINUTES, DRAW_START_MINUTES, formatDrawTime } from "@/lib/time";

const Rows = ({
  lotteries,
  today,
  announced = {},
}: {
  lotteries: Lottery[];
  /** English weekday name of today ("Thursday"), to highlight its row. */
  today?: string;
  /** Announced draw date per lottery code (bumpers only). */
  announced?: Record<string, string>;
}) => (
  <tbody>
    {lotteries.map(({ code, name, day, jackpot, ticketPrice }) => (
      <tr key={code} className={day === today ? "is-today" : undefined}>
        <th scope="row">
          {t(day)}
          {announced[code] ? (
            <Link className="sched-date" href={lotteryPath(code, announced[code])}>
              {t("Next draw: {date}", { date: formatDate(announced[code]) })}
            </Link>
          ) : null}
        </th>
        <td>
          <Link href={lotteryPath(code)}>{t(name)}</Link>
        </td>
        <td>{t(jackpot)}</td>
        <td>{ticketPrice}</td>
      </tr>
    ))}
  </tbody>
);

/**
 * Weekly timetable (and optionally the bumper calendar). `today` highlights the current weekday;
 * `announced` adds the published date of each upcoming bumper draw.
 */
const ScheduleTable = ({
  today,
  withBumpers = false,
  announced,
}: {
  today?: string;
  withBumpers?: boolean;
  announced?: Record<string, string>;
}) => (
  <div className="sched">
    <div className="sheet-scroll">
      <table>
        <caption>{t("Weekly draws, every day at {time}", { time: formatDrawTime(DRAW_START_MINUTES) })}</caption>
        <thead>
          <tr>
            <th scope="col">{t("Day")}</th>
            <th scope="col">{t("Lottery")}</th>
            <th scope="col">{t("1st prize")}</th>
            <th scope="col">{t("Ticket")}</th>
          </tr>
        </thead>
        <Rows lotteries={WEEKLY_LOTTERIES} today={today} />
      </table>
    </div>
    {withBumpers && (
      <div className="sheet-scroll">
        <table>
          <caption>
            {t("Bumper lotteries through the year, drawn at {time}", { time: formatDrawTime(BUMPER_START_MINUTES) })}
          </caption>
          <thead>
            <tr>
              <th scope="col">{t("Usual month")}</th>
              <th scope="col">{t("Lottery")}</th>
              <th scope="col">{t("1st prize")}</th>
              <th scope="col">{t("Ticket")}</th>
            </tr>
          </thead>
          <Rows lotteries={BUMPER_LOTTERIES} announced={announced} />
        </table>
      </div>
    )}
  </div>
);

export default ScheduleTable;
