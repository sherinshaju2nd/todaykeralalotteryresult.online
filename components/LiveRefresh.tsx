"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getISTDate, isLiveWindow } from "@/lib/time";

/** How often an open page re-reads the result while a draw is being announced. */
const LIVE_REFRESH_MS = 20_000;

/**
 * Keeps a page showing today's draw up to date without a permanent connection to the database:
 * - reloads once if the page was rendered on an earlier day;
 * - during the draw window re-reads the result every 20 seconds, only while the tab is visible
 *   and only until the result is complete;
 * - re-reads straight away when the visitor comes back to the tab;
 * - marks the numbers that arrive while the page is open ("is-new"), so the eye finds them.
 */
const LiveRefresh = ({ renderedDate, complete }: { renderedDate: string; complete: boolean }) => {
  const router = useRouter();

  useEffect(() => {
    const isStale = () => getISTDate() !== renderedDate;
    const shouldRefresh = () => isStale() || (isLiveWindow() && !complete && !document.hidden);
    if (isStale()) router.refresh();

    const timer = window.setInterval(() => {
      if (shouldRefresh()) router.refresh();
    }, LIVE_REFRESH_MS);
    const onVisible = () => {
      if (!document.hidden && shouldRefresh()) router.refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [router, renderedDate, complete]);

  useEffect(() => {
    const main = document.getElementById("main");
    if (complete || !main) return;
    const readNumbers = () => Array.from(main.querySelectorAll<HTMLElement>(".first-number, .nums li"));
    const seen = new Set(readNumbers().map(({ textContent }) => textContent ?? ""));
    const observer = new MutationObserver(() => {
      for (const element of readNumbers()) {
        const text = element.textContent ?? "";
        if (seen.has(text)) continue;
        seen.add(text);
        element.classList.add("is-new");
      }
    });
    observer.observe(main, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [complete]);

  return null;
};

export default LiveRefresh;
