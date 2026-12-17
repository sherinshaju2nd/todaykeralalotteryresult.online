import Link from "next/link";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, type Lottery } from "@/lib/lotteries";
import { lotteryPath } from "@/lib/site";
import { DRAW_TIME_LABEL } from "@/lib/time";

const Rows = ({ lotteries, today }: { lotteries: Lottery[]; today?: string }) => (
  <tbody>
    {lotteries.map(({ code, name, day, jackpot, ticketPrice }) => (
      <tr key={code} className={day === today ? "is-today" : undefined}>
        <th scope="row">{day}</th>
        <td>
          <Link href={lotteryPath(code)}>{name}</Link>
        </td>
        <td>{jackpot}</td>
        <td>{ticketPrice}</td>
      </tr>
    ))}
  </tbody>
);

/** Weekly timetable (and optionally the bumper calendar). `today` highlights the current weekday. */
const ScheduleTable = ({ today, withBumpers = false }: { today?: string; withBumpers?: boolean }) => (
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
          <caption>Bumper lotteries through the year</caption>
          <thead>
            <tr>
              <th scope="col">Usual month</th>
              <th scope="col">Lottery</th>
              <th scope="col">1st prize</th>
              <th scope="col">Ticket</th>
            </tr>
          </thead>
          <Rows lotteries={BUMPER_LOTTERIES} />
        </table>
      </div>
    )}
  </div>
);

export default ScheduleTable;
