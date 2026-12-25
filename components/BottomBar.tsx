"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import LiquidFilter, { type LiquidSize } from "./LiquidFilter";
import ScanButton from "./ScanButton";

export interface BarTab {
  href: string;
  label: string;
  icon: "home" | "check" | "lotteries" | "results";
  /** Other addresses that belong to this tab, e.g. every lottery's page. */
  also?: string[];
}

/** Horizontal movement that turns a tap into a drag. */
const DRAG_START_PX = 8;
/** A page that never loads (offline) must not leave the wrong tab highlighted. */
const CHOSEN_TIMEOUT_MS = 8000;

/** The same Lucide shapes as the main site and the mobile app. */
const ICONS: Record<BarTab["icon"], ReactNode> = {
  home: (
    <>
      <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
      <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    </>
  ),
  check: (
    <>
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
    </>
  ),
  lotteries: (
    <>
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </>
  ),
  results: (
    <>
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
      <path d="m9 16 2 2 4-4" />
    </>
  ),
};

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), max);

const isUnder = (path: string, base: string): boolean =>
  base === "/" ? path === "/" : path === base || path.startsWith(`${base}/`);

/** Short tick where the phone supports it (Android). */
const tick = (): void => {
  navigator.vibrate?.(8);
};

/**
 * Phone tab bar in liquid glass: four tabs with a lens behind the selected one, which can also be
 * dragged across them, and a Scan button. The shape and layout are this site's own (app/mobile.css),
 * so the lens takes its place from the tabs as they are drawn.
 */
const BottomBar = ({ tabs, label }: { tabs: BarTab[]; label: string }) => {
  const pathname = usePathname();
  const router = useRouter();
  const row = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  /** The click the browser fires after a drag must not open the tab under the finger a second time. */
  const ignoreClick = useRef(false);
  /** Read in the browser: addresses are rewritten on the server, so its path is not the visitor's. */
  const [routeIndex, setRouteIndex] = useState(-1);
  /** Tab just tapped: highlighted at once, before its page has loaded. */
  const [chosen, setChosen] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ x: number; index: number } | null>(null);
  const [lens, setLens] = useState({ x: 0, width: 0 });
  /** Size of the glass surface, for the filter that bends the page behind it. */
  const [surface, setSurface] = useState<LiquidSize | null>(null);

  useEffect(() => {
    const here = window.location.pathname.replace(/\/+$/, "") || "/";
    setRouteIndex(tabs.findIndex(({ href, also = [] }) => [href, ...also].some((base) => isUnder(here, base))));
    setChosen(null);
  }, [pathname, tabs]);

  useEffect(() => {
    if (chosen === null) return;
    const timer = window.setTimeout(() => setChosen(null), CHOSEN_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [chosen]);

  const highlighted = drag?.index ?? chosen ?? routeIndex;

  const tabElements = (): HTMLAnchorElement[] => [...(row.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])];

  const measure = useCallback(() => {
    const element = row.current;
    if (!element?.offsetWidth) return; // hidden on wide screens
    const tab = element.querySelectorAll<HTMLAnchorElement>("a")[Math.max(highlighted, 0)];
    if (tab) setLens({ x: tab.offsetLeft, width: tab.offsetWidth });
    // Glass on each tab (droplets) or on the whole row.
    const glass = element.querySelector<HTMLElement>("a.liquid:not([data-active='true'])") ?? element;
    setSurface({ width: glass.offsetWidth, height: glass.offsetHeight });
  }, [highlighted]);

  useEffect(() => {
    measure();
    if (!row.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(row.current);
    return () => observer.disconnect();
  }, [measure]);

  /** The tab nearest to the finger, and where the lens sits while it follows the finger. */
  const lensAt = (clientX: number): { x: number; index: number } | null => {
    const elements = tabElements();
    const left = row.current?.getBoundingClientRect().left;
    if (left === undefined || elements.length === 0) return null;
    const x = clientX - left;
    const distances = elements.map(({ offsetLeft, offsetWidth }) => Math.abs(offsetLeft + offsetWidth / 2 - x));
    const last = elements[elements.length - 1];
    return { x: clamp(x - lens.width / 2, elements[0].offsetLeft, last.offsetLeft), index: distances.indexOf(Math.min(...distances)) };
  };

  const onPointerDown = ({ clientX, clientY }: PointerEvent) => {
    ignoreClick.current = false;
    start.current = { x: clientX, y: clientY };
  };

  const onPointerMove = ({ clientX, clientY, currentTarget, pointerId }: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    if (!drag) {
      const dx = Math.abs(clientX - start.current.x);
      const dy = Math.abs(clientY - start.current.y);
      if (dx <= DRAG_START_PX || dx <= dy * 1.5) return;
      currentTarget.setPointerCapture(pointerId);
    }
    const next = lensAt(clientX);
    if (!next) return;
    if (drag && drag.index !== next.index) tick();
    setDrag(next);
  };

  const endDrag = (open: boolean) => {
    start.current = null;
    if (!drag) return;
    setDrag(null);
    ignoreClick.current = true;
    if (open) tabElements()[drag.index]?.click();
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!ignoreClick.current || !event.nativeEvent.isTrusted) return;
    ignoreClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const onTabClick = (event: MouseEvent, index: number, href: string) => {
    if (window.location.pathname === href) {
      // Tapping the tab you are on goes back to the top.
      event.preventDefault();
      window.scrollTo({ top: 0 });
      return;
    }
    setChosen(index);
  };

  return (
    <nav className="bottom-bar" aria-label={label}>
      <LiquidFilter size={surface} />
      <div
        ref={row}
        className="bar-tabs"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => endDrag(true)}
        onPointerCancel={() => endDrag(false)}
        onClickCapture={onClickCapture}
      >
        <span
          className="bar-lens"
          aria-hidden="true"
          data-shown={highlighted >= 0}
          data-dragging={drag !== null}
          style={{ transform: `translateX(${drag?.x ?? lens.x}px)`, width: lens.width }}
        />
        {tabs.map(({ href, label: name, icon }, index) => (
          <NextLink
            key={href}
            className="liquid"
            href={href}
            prefetch={false}
            // Slides the way the tabs lie. The page is fetched as the finger lands, so it is there on release.
            transitionTypes={[index >= routeIndex ? "nav-forward" : "nav-back"]}
            onPointerDown={() => router.prefetch(href)}
            draggable={false}
            data-active={highlighted === index}
            aria-current={routeIndex === index ? "page" : undefined}
            onClick={(event) => onTabClick(event, index, href)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {ICONS[icon]}
            </svg>
            <span>{name}</span>
          </NextLink>
        ))}
      </div>
      <ScanButton className="bar-scan" label="Scan ticket with camera" iconOnly />
    </nav>
  );
};

export default BottomBar;
