"use client";

import { useEffect, useState } from "react";
import { DRAW_END_MINUTES, DRAW_START_MINUTES, drawStartTimestamp, getISTDate } from "@/lib/time";

const pad = (value: number): string => String(value).padStart(2, "0");

/**
 * Time left until a draw starts. `date` defaults to today; `startMinutes` is 3 PM for weekly
 * draws and 2 PM for bumpers. Shows a live label during the draw and a finished label after it.
 */
const Countdown = ({ startMinutes = DRAW_START_MINUTES, date }: { startMinutes?: number; date?: string }) => {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) return <span className="countdown" aria-hidden="true">--:--:--</span>;

  const start = drawStartTimestamp(date ?? getISTDate(new Date(now)), startMinutes);
  const left = Math.floor((start - now) / 1000);
  if (left <= 0) {
    const end = start + (DRAW_END_MINUTES - startMinutes) * 60_000;
    return now < end ? (
      <span className="countdown is-live">Draw in progress</span>
    ) : (
      <span className="countdown is-done">Draw finished</span>
    );
  }
  const days = Math.floor(left / 86_400);
  return (
    <span className="countdown" role="timer" aria-label="Time until the draw starts">
      {days > 0 ? <span className="countdown-days">{days}d </span> : null}
      {pad(Math.floor((left % 86_400) / 3600))}:{pad(Math.floor((left % 3600) / 60))}:{pad(left % 60)}
    </span>
  );
};

export default Countdown;
