import CountdownClient from "./CountdownClient";
import { t } from "@/lib/i18n/t";

/**
 * Time left until a draw starts. `date` defaults to today; `startMinutes` is 3 PM for weekly
 * draws and 2 PM for bumpers. Shows a live label during the draw and a finished label after it.
 */
const Countdown = ({ startMinutes, date }: { startMinutes?: number; date?: string }) => (
  <CountdownClient
    startMinutes={startMinutes}
    date={date}
    labels={{
      live: t("Draw in progress"),
      done: t("Draw finished"),
      aria: t("Time until the draw starts"),
      days: t("d"),
    }}
  />
);

export default Countdown;
