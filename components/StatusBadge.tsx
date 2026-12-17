import type { PostponedDraw } from "@/lib/draws";
import { formatDate } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { titleCase } from "@/lib/text";

export type BadgeKind = "live" | "completed" | "postponed";

const DEFAULT_LABELS: Record<BadgeKind, string> = {
  live: "Live: result in progress",
  completed: "Result complete",
  postponed: "No draw",
};

/**
 * Small status pill: red and pulsing while live, green when complete, amber when there is no draw.
 * `label` is English source text and is translated here.
 */
const StatusBadge = ({ kind, label }: { kind: BadgeKind; label?: string }) => (
  <span className={`badge badge-${kind}`}>
    <span className="badge-dot" aria-hidden="true" />
    {t(label ?? DEFAULT_LABELS[kind])}
  </span>
);

export default StatusBadge;

const POSTPONED_LABELS: Record<string, string> = {
  postponed: "Draw postponed",
  cancelled: "Draw cancelled",
  holiday: "Holiday: no draw",
  no_draw: "No draw",
};

/** English source label for a postponed entry (StatusBadge translates it). */
export const postponedLabel = (entry: PostponedDraw): string => POSTPONED_LABELS[entry.status] ?? "No draw";

const POSTPONED_TEXT: Record<string, string> = {
  postponed: "The {lottery} draw has been postponed",
  cancelled: "The {lottery} draw has been cancelled",
};

/** "The Karunya draw has been postponed (Onam). New draw date: 2 September 2026." in the page language. */
export const describePostponed = (entry: PostponedDraw, lotteryName: string): string => {
  const what = t(POSTPONED_TEXT[entry.status] ?? "There is no {lottery} draw on this day", { lottery: lotteryName });
  const reason = entry.reason?.trim() ? ` (${titleCase(entry.reason)})` : "";
  const moved =
    entry.rescheduled_date && entry.rescheduled_date !== entry.draw_date
      ? ` ${t("New draw date: {date}.", { date: formatDate(entry.rescheduled_date) })}`
      : "";
  return `${what}${reason}.${moved}`;
};
