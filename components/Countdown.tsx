"use client";

import { useEffect, useState } from "react";
import { DRAW_END_MINUTES, DRAW_START_MINUTES } from "@/lib/time";

const istSeconds = (): number => {
  const [h = "0", m = "0", s = "0"] = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .format(new Date())
    .split(":");
  return Number(h) * 3600 + Number(m) * 60 + Number(s);
};

const pad = (value: number): string => String(value).padStart(2, "0");

/** Time left until today's 3 PM draw. Shows a live label during the draw, nothing after it. */
const Countdown = () => {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(istSeconds());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (now === null) return <span className="countdown" aria-hidden="true">--:--:--</span>;
  const left = DRAW_START_MINUTES * 60 - now;
  if (left <= 0) {
    return now < DRAW_END_MINUTES * 60 ? (
      <span className="countdown is-live">Draw in progress</span>
    ) : (
      <span className="countdown is-done">Draw finished</span>
    );
  }
  return (
    <span className="countdown" role="timer" aria-label="Time until the 3 PM draw">
      {pad(Math.floor(left / 3600))}:{pad(Math.floor((left % 3600) / 60))}:{pad(left % 60)}
    </span>
  );
};

export default Countdown;
