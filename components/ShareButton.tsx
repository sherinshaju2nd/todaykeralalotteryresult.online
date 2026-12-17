"use client";

import { useEffect, useState } from "react";

export interface ShareLabels {
  share: string;
  copied: string;
  failed: string;
}

type ShareState = "idle" | "copied" | "failed";

/** How long the "Link copied" / failure note stays before the button returns to normal. */
const NOTE_MS = 2500;

/**
 * Shares the page: the phone's share sheet (WhatsApp and the rest) where the browser has one,
 * otherwise the address is copied. The page title already carries the lottery, date and first prize.
 */
const ShareButton = ({ labels }: { labels: ShareLabels }) => {
  const [state, setState] = useState<ShareState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), NOTE_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  const onShare = async () => {
    const url = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? window.location.href;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: document.title, text: document.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setState("copied");
    } catch (err: unknown) {
      // The visitor closed the share sheet: nothing went wrong.
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.error("Sharing the result failed:", err instanceof Error ? err.message : String(err));
      setState("failed");
    }
  };

  return (
    <div className="share">
      <button type="button" className="btn btn-quiet share-btn" onClick={onShare}>
        {labels.share}
      </button>
      <p className="share-note" role="status" data-state={state}>
        {state === "copied" ? labels.copied : state === "failed" ? labels.failed : ""}
      </p>
    </div>
  );
};

export default ShareButton;
