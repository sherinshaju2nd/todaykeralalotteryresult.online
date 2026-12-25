"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type TouchEvent } from "react";

export interface ScreenTab {
  id: string;
  label: string;
  /**
   * CSS selectors of the sections this tab shows. The first tab lists none: it shows every section
   * that no other tab claims.
   */
  parts?: string[];
}

/** Same width at which the header folds into its phone layout. */
const PHONE = "(max-width: 47.99rem)";
/** Finger travel that counts as a swipe to the next tab. */
const SWIPE_PX = 70;
/** Swipes starting this close to the screen edge belong to the phone's own back gesture. */
const EDGE_PX = 24;
/** Places where a sideways finger means something else: rows that may scroll, and typing. */
const MAY_SCROLL = ".sheet-scroll, .week-strip, .screen-tabs";
const TYPING = "input, textarea, select";

const ownsSwipe = (target: EventTarget): boolean => {
  if (!(target instanceof Element)) return false;
  const row = target.closest(MAY_SCROLL);
  return Boolean(target.closest(TYPING)) || (row !== null && row.scrollWidth > row.clientWidth + 1);
};

const KEEP = ".crumbs, .app-head, style, script";

/** On phones, each tab hides what belongs to the others. Wide screens show the whole page. */
const buildStyles = (tabs: ScreenTab[]): string => {
  const claimed = tabs.flatMap(({ parts = [] }) => parts).join(", ");
  const rules = tabs.map(({ id, parts = [] }, index) => {
    const root = `.screens[data-tab="${id}"]`;
    if (index === 0) return `${root} :is(${claimed}) { display: none !important; }`;
    return `${root} > .stack > :not(${[KEEP, ...parts].join(", ")}) { display: none !important; }
${root} > :not(.stack, .screen-tabs, style, script, noscript) { visibility: hidden; height: 0; min-height: 0; margin: 0; padding: 0; border: 0; overflow: hidden; }`;
  });
  return `@media ${PHONE} {\n${rules.join("\n")}\n}`;
};

/**
 * Turns a long page into an app screen on phones: a tab row under the app bar, one group of
 * sections at a time, and a sideways swipe between them. Every section stays in the page, so
 * search engines and wide screens get all of it.
 */
const ScreenTabs = ({ tabs, label, children }: { tabs: ScreenTab[]; label: string; children: ReactNode }) => {
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(tabs[0]?.id ?? "");
  const index = Math.max(tabs.findIndex(({ id }) => id === active), 0);

  const open = useCallback(
    (next: number, { toTop = true }: { toTop?: boolean } = {}) => {
      const tab = tabs[next];
      const element = root.current;
      if (!tab || !element || next === index) return;
      setActive(tab.id);
      const row = element.querySelector<HTMLElement>(".screen-tabs");
      row?.children[next]?.scrollIntoView({ block: "nearest", inline: "center" });
      // Start the new tab from its beginning, like opening a screen.
      if (toTop && element.getBoundingClientRect().top < 0) element.scrollIntoView({ block: "start", behavior: "instant" });
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const from = next > index ? 28 : -28;
      requestAnimationFrame(() => {
        element.querySelectorAll<HTMLElement>(":scope > .stack > *").forEach((section) => {
          if (section.offsetHeight === 0 || section.matches(".app-head, .crumbs")) return;
          section.animate([{ transform: `translateX(${from}px)`, opacity: 0.3 }, { transform: "none", opacity: 1 }], {
            duration: 240,
            easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
          });
        });
      });
    },
    [index, tabs],
  );

  // A link to a section inside a closed tab (#claim-heading) opens that tab first.
  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;
      if (!target || !root.current?.contains(target) || !window.matchMedia(PHONE).matches) return;
      const owner = tabs.findIndex(({ parts = [] }) => parts.length > 0 && target.closest(parts.join(", ")));
      open(Math.max(owner, 0), { toTop: false });
      requestAnimationFrame(() => target.scrollIntoView());
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [open, tabs]);

  if (tabs.length < 2) return <div className="screens">{children}</div>;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (index + step + tabs.length) % tabs.length;
    open(next);
    (event.currentTarget.children[next] as HTMLElement | undefined)?.focus();
  };

  const onTouchStart = ({ touches, target }: TouchEvent) => {
    const finger = touches[0];
    const nearEdge = finger.clientX < EDGE_PX || finger.clientX > window.innerWidth - EDGE_PX;
    touch.current = touches.length > 1 || ownsSwipe(target) || nearEdge ? null : { x: finger.clientX, y: finger.clientY };
  };

  const onTouchEnd = ({ changedTouches }: TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start || !window.matchMedia(PHONE).matches) return;
    const dx = changedTouches[0].clientX - start.x;
    const dy = changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy) * 2) return;
    open(index + (dx < 0 ? 1 : -1));
  };

  return (
    <div ref={root} className="screens" data-tab={active} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <style dangerouslySetInnerHTML={{ __html: buildStyles(tabs) }} />
      {/* Without JavaScript the tabs cannot work: show everything. */}
      <noscript>
        <style>{".screens :is(.stack > *) { display: block !important; } .screen-tabs { display: none !important; }"}</style>
      </noscript>
      <div className="screen-tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map(({ id, label: name }, position) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={position === index}
            tabIndex={position === index ? 0 : -1}
            onClick={() => open(position)}
          >
            {name}
          </button>
        ))}
      </div>
      {children}
    </div>
  );
};

export default ScreenTabs;
