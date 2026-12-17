import Link from "next/link";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { lotteryPath } from "@/lib/site";
import { DRAW_TIME_LABEL, formatDate } from "@/lib/time";

const Rows = ({
  lotteries,
  today,
  announced = {},
}: {
  lotteries: Lottery[];
  today?: string;
  /** Announced draw date per lottery code (bumpers only). */
  announced?: Record<string, string>;
}) => (
  <tbody>
    {lotteries.map(({ code, name, day, jackpot, ticketPrice }) => (
      <tr key={code} className={day === today ? "is-today" : undefined}>
        <th scope="row">
          {day}
          {announced[code] ? (
            <Link className="sched-date" href={lotteryPath(code, announced[code])}>
              Next draw: {formatDate(announced[code])}
            </Link>
          ) : null}
        </th>
        <td>
          <Link href={lotteryPath(code)}>{name}</Link>
        </td>
        <td>{jackpot}</td>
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
        <caption>Weekly draws, every day at {DRAW_TIME_LABEL}</caption>
        <thead>
          <tr>
            <th scope="col">Day</th>
            <th scope="col">Lottery</th>
            <th scope="col">1st prize</th>
            <th scope="col">Ticket</th>
          </tr>
        </thead>
        <Rows lotteries={WEEKLY_LOTTERIES} today={today} />
      </table>
    </div>
    {withBumpers && (
      <div className="sheet-scroll">
        <table>
          <caption>Bumper lotteries through the year, drawn at 2:00 PM</caption>
          <thead>
            <tr>
              <th scope="col">Usual month</th>
              <th scope="col">Lottery</th>
              <th scope="col">1st prize</th>
              <th scope="col">Ticket</th>
            </tr>
          </thead>
          <Rows lotteries={BUMPER_LOTTERIES} announced={announced} />
        </table>
      </div>
    )}
  </div>
);

export default ScheduleTable;
