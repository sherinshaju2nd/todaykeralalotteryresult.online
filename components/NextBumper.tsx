import Link from "next/link";
import Countdown from "./Countdown";
import type { DatedDraw } from "@/lib/schedule";
import { lotteryPath } from "@/lib/site";
import { formatDate, formatDrawTime, formatWeekday } from "@/lib/time";

/** Highlight for the next announced bumper draw: date, first prize, countdown and a link to its page. */
const NextBumper = ({ bumper }: { bumper: DatedDraw | null }) => {
  if (!bumper) return null;
  const { lottery, date, startMinutes } = bumper;
  return (
    <aside className="next-bumper" aria-labelledby="next-bumper-heading">
      <div className="next-bumper-body">
        <h2 id="next-bumper-heading">Next bumper: {lottery.name}</h2>
        <p>
          <time dateTime={date}>
            {formatWeekday(date)}, {formatDate(date)}
          </time>{" "}
          at {formatDrawTime(startMinutes)}. First prize {lottery.jackpot}, ticket {lottery.ticketPrice}.
        </p>
        <Link className="status-link" href={lotteryPath(lottery.code, date)}>
          {lottery.name} draw details and countdown
        </Link>
      </div>
      <Countdown date={date} startMinutes={startMinutes} />
    </aside>
  );
};

export default NextBumper;
