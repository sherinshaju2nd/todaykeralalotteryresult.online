"use client";

import { useEffect } from "react";

type Gsap = typeof import("gsap").gsap;
type Kind = "ticket" | "drums" | "blocks" | "balls";

const CARD = ".first[data-prize]";
/** The animation library is fetched on the visitor's first action, so it never slows the first paint. */
const START_EVENTS = ["pointerdown", "pointermove", "touchstart", "keydown", "scroll"] as const;
/** Furthest the prize leans, in degrees. */
const MAX_X = 11;
const MAX_Y = 16;
/** Phone movement is read at most this often. */
const TILT_EVERY_MS = 50;

const clamp = (value: number, limit: number): number => Math.min(Math.max(value, -limit), limit);

/** Hands the pieces back to the stylesheet once a replay is over. */
const settle = (gsap: Gsap, pieces: HTMLElement[]) => () => gsap.set(pieces, { clearProps: "all" });

/** What a tap on the prize replays: each site's own piece of machinery. */
const REPLAY: Record<Kind, (gsap: Gsap, card: HTMLElement, pieces: HTMLElement[]) => void> = {
  ticket: (gsap, card) => {
    const turn = { spin: 0 };
    gsap.to(turn, {
      spin: 360,
      duration: 0.9,
      ease: "power2.inOut",
      onUpdate: () => card.style.setProperty("--spin", turn.spin.toFixed(1)),
      onComplete: () => card.style.removeProperty("--spin"),
    });
  },
  drums: (gsap, _card, pieces) => {
    gsap.fromTo(pieces, { rotationX: -360 }, { rotationX: 0, duration: 0.85, stagger: 0.07, ease: "power3.out", onComplete: settle(gsap, pieces) });
  },
  blocks: (gsap, _card, pieces) => {
    gsap.fromTo(
      pieces,
      { y: 0 },
      { y: "-55%", rotation: "random(-14, 14)", duration: 0.2, stagger: 0.045, ease: "power2.out", yoyo: true, repeat: 1, onComplete: settle(gsap, pieces) },
    );
  },
  balls: (gsap, _card, pieces) => {
    gsap.fromTo(pieces, { rotation: -360, y: "-30%" }, { rotation: 0, y: 0, duration: 0.8, stagger: 0.05, ease: "back.out(1.6)", onComplete: settle(gsap, pieces) });
  },
};

const setup = (gsap: Gsap): (() => void) => {
  const leans = new WeakMap<HTMLElement, { rx: number; ry: number }>();
  let held: HTMLElement | null = null;

  const lean = (card: HTMLElement, rx: number, ry: number, duration: number, ease = "power3.out") => {
    const state = leans.get(card) ?? { rx: 0, ry: 0 };
    leans.set(card, state);
    gsap.to(state, {
      rx,
      ry,
      duration,
      ease,
      overwrite: true,
      onUpdate: () => {
        card.style.setProperty("--rx", state.rx.toFixed(2));
        card.style.setProperty("--ry", state.ry.toFixed(2));
      },
    });
  };

  const release = () => {
    if (held) lean(held, 0, 0, 0.9, "elastic.out(1, 0.5)");
    held = null;
  };

  const onMove = ({ target, clientX, clientY }: PointerEvent) => {
    const card = target instanceof Element ? target.closest<HTMLElement>(CARD) : null;
    if (held && held !== card) release();
    held = card;
    if (!card) return;
    const { left, top, width, height } = card.getBoundingClientRect();
    lean(card, ((clientY - top) / height - 0.5) * -2 * MAX_X, ((clientX - left) / width - 0.5) * 2 * MAX_Y, 0.4);
  };

  const onUp = ({ pointerType }: PointerEvent) => {
    if (pointerType !== "mouse") release();
  };

  const onClick = ({ target }: MouseEvent) => {
    const card = target instanceof Element ? target.closest<HTMLElement>(CARD) : null;
    const hasSelection = (window.getSelection()?.toString() ?? "") !== "";
    if (!card || card.classList.contains("is-pending") || hasSelection) return;
    const replay = REPLAY[card.dataset.prize as Kind];
    replay?.(gsap, card, Array.from(card.querySelectorAll<HTMLElement>(".pn-c")));
  };

  // Phones: the prize leans with the hand. iPhones ask permission for this, so they are left out.
  let rest: { beta: number; gamma: number } | null = null;
  let lastTilt = 0;
  const onTilt = ({ beta, gamma, timeStamp }: DeviceOrientationEvent) => {
    if (held || beta === null || gamma === null || timeStamp - lastTilt < TILT_EVERY_MS) return;
    lastTilt = timeStamp;
    rest ??= { beta, gamma };
    // The resting angle follows the hand slowly, so a new way of holding the phone becomes level.
    rest.beta += (beta - rest.beta) * 0.03;
    rest.gamma += (gamma - rest.gamma) * 0.03;
    const rx = clamp((beta - rest.beta) * -0.4, MAX_X);
    const ry = clamp((gamma - rest.gamma) * 0.55, MAX_Y);
    document.querySelectorAll<HTMLElement>(CARD).forEach((card) => {
      const { top, bottom } = card.getBoundingClientRect();
      if (bottom > 0 && top < window.innerHeight) lean(card, rx, ry, 0.3);
    });
  };
  const needsPermission = typeof (window.DeviceOrientationEvent as { requestPermission?: unknown } | undefined)?.requestPermission === "function";
  const followsHand = "DeviceOrientationEvent" in window && !needsPermission && window.matchMedia("(pointer: coarse)").matches;

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerup", onUp);
  document.addEventListener("pointercancel", release);
  document.documentElement.addEventListener("pointerleave", release);
  document.addEventListener("click", onClick);
  if (followsHand) window.addEventListener("deviceorientation", onTilt);
  return () => {
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerup", onUp);
    document.removeEventListener("pointercancel", release);
    document.documentElement.removeEventListener("pointerleave", release);
    document.removeEventListener("click", onClick);
    window.removeEventListener("deviceorientation", onTilt);
  };
};

/**
 * Makes the first prize a 3D object: it leans towards the finger or mouse, follows the phone's
 * movement, and a tap replays its arrival. The arrival itself is plain CSS (app/prize.css), so
 * the page shows it without waiting for any script. Visitors who ask for less motion get none.
 */
const PrizeMotion = () => {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    const start = async () => {
      START_EVENTS.forEach((name) => window.removeEventListener(name, start));
      try {
        const { gsap } = await import("gsap");
        if (!cancelled) stop = setup(gsap);
      } catch (err: unknown) {
        console.warn("[prize] motion not loaded:", err instanceof Error ? err.message : String(err));
      }
    };
    START_EVENTS.forEach((name) => window.addEventListener(name, start, { passive: true }));
    return () => {
      cancelled = true;
      START_EVENTS.forEach((name) => window.removeEventListener(name, start));
      stop?.();
    };
  }, []);
  return null;
};

export default PrizeMotion;
