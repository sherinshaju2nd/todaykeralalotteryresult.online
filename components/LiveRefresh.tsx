"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDrawPhase, getISTDate } from "@/lib/time";

const REFRESH_MS = 60_000;

/**
 * Keeps a cached page honest: reloads its data once if it was rendered on an earlier day,
 * and every minute while the 3 PM draw is being announced.
 */
const LiveRefresh = ({ renderedDate, complete }: { renderedDate: string; complete: boolean }) => {
  const router = useRouter();

  useEffect(() => {
    if (getISTDate() !== renderedDate) router.refresh();
    const timer = window.setInterval(() => {
      const stale = getISTDate() !== renderedDate;
      if (stale || (getDrawPhase() === "live" && !complete && !document.hidden)) router.refresh();
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [router, renderedDate, complete]);

  return null;
};

export default LiveRefresh;
