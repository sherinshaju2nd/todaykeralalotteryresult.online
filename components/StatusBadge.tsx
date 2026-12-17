import type { PostponedDraw } from "@/lib/draws";
import { titleCase } from "@/lib/text";
import { formatDate } from "@/lib/time";

export type BadgeKind = "live" | "completed" | "postponed";

const DEFAULT_LABELS: Record<BadgeKind, string> = {
  live: "Live: result in progress",
  completed: "Result complete",
  postponed: "No draw",
};

/** Small status pill: red and pulsing while live, green when complete, amber when there is no draw. */
const StatusBadge = ({ kind, label }: { kind: BadgeKind; label?: string }) => (
  <span className={`badge badge-${kind}`}>
    <span className="badge-dot" aria-hidden="true" />
    {label ?? DEFAULT_LABELS[kind]}
  </span>
);

export default StatusBadge;

const POSTPONED_LABELS: Record<string, string> = {
  postponed: "Draw postponed",
  cancelled: "Draw cancelled",
  holiday: "Holiday: no draw",
  no_draw: "No draw",
};

export const postponedLabel = (entry: PostponedDraw): string => POSTPONED_LABELS[entry.status] ?? "No draw";

/** "The Karunya draw has been postponed (Onam). New draw date: 2 September 2026." */
export const describePostponed = (entry: PostponedDraw, lotteryName: string): string => {
  const what =
    entry.status === "postponed"
      ? `The ${lotteryName} draw has been postponed`
      : entry.status === "cancelled"
        ? `The ${lotteryName} draw has been cancelled`
        : `There is no ${lotteryName} draw on this day`;
  const reason = entry.reason?.trim() ? ` (${titleCase(entry.reason)})` : "";
  const moved =
    entry.rescheduled_date && entry.rescheduled_date !== entry.draw_date
      ? ` New draw date: ${formatDate(entry.rescheduled_date)}.`
      : "";
  return `${what}${reason}.${moved}`;
};
