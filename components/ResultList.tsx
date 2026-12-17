import Link from "./Link";
import { getDrawTitle, hasFirstPrize, type Draw } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { lotteryPath } from "@/lib/site";

/** A list of draws: date, lottery, first prize ticket. Each row opens the full result. */
const ResultList = ({ draws, emptyText }: { draws: Draw[]; emptyText?: string }) =>
  draws.length === 0 ? (
    <p className="empty">{emptyText ?? t("No results found.")}</p>
  ) : (
    <ul className="result-list">
      {draws.map((draw) => (
        <li key={`${draw.lottery_code}-${draw.draw_date}`}>
          <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
            <span className="rl-date">
              <time dateTime={draw.draw_date}>{formatDate(draw.draw_date)}</time>
              <span className="rl-day">{formatWeekday(draw.draw_date)}</span>
            </span>
            <span className="rl-name">
              {t(getDrawTitle(draw))} <span className="rl-code">{draw.draw_code}</span>
            </span>
            <span className="rl-ticket">{hasFirstPrize(draw) ? draw.first.ticket : t("Pending")}</span>
          </Link>
        </li>
      ))}
    </ul>
  );

export default ResultList;
