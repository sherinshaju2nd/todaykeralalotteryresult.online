import Countdown from "./Countdown";
import Link from "./Link";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import type { DatedDraw } from "@/lib/schedule";
import { lotteryPath } from "@/lib/site";
import { formatDrawTime } from "@/lib/time";

/** Highlight for the next announced bumper draw: date, first prize, countdown and a link to its page. */
const NextBumper = ({ bumper }: { bumper: DatedDraw | null }) => {
  if (!bumper) return null;
  const { lottery, date, startMinutes } = bumper;
  return (
    <aside className="next-bumper" aria-labelledby="next-bumper-heading">
      <div className="next-bumper-body">
        <h2 id="next-bumper-heading">{t("Next bumper: {lottery}", { lottery: lottery.name })}</h2>
        <p>
          <time dateTime={date}>
            {formatWeekday(date)}, {formatDate(date)}
          </time>
          {", "}
          {formatDrawTime(startMinutes)}.{" "}
          {t("First prize {jackpot}, ticket {price}.", { jackpot: lottery.jackpot, price: lottery.ticketPrice })}
        </p>
        <Link className="status-link" href={lotteryPath(lottery.code, date)}>
          {t("{lottery} draw details and countdown", { lottery: lottery.name })}
        </Link>
      </div>
      <Countdown date={date} startMinutes={startMinutes} />
    </aside>
  );
};

export default NextBumper;
