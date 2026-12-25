"use client";

import { useEffect, useState } from "react";

export interface LiquidSize {
  width: number;
  height: number;
}

/** How far the page behind bends at the rim, in pixels, and how wide the bending rim is. */
const BEND = 46;
const RIM = 0.2;

/**
 * Picture that tells the filter where to look: red moves sideways, blue up and down, and the grey
 * middle leaves the page as it is, so only the rim bends like the edge of a drop.
 */
const rimMap = ({ width, height }: LiquidSize): string => {
  const radius = height / 2;
  const rim = height * RIM;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="r" x1="100%" x2="0%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="red"/></linearGradient><linearGradient id="b" x1="0%" x2="0%" y1="0%" y2="100%"><stop offset="0%" stop-color="#000"/><stop offset="100%" stop-color="blue"/></linearGradient></defs><rect width="${width}" height="${height}"/><rect width="${width}" height="${height}" rx="${radius}" fill="url(#r)"/><rect width="${width}" height="${height}" rx="${radius}" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="${rim}" y="${rim}" width="${width - rim * 2}" height="${height - rim * 2}" rx="${radius - rim}" fill="rgb(128,128,128)" style="filter:blur(${rim / 2}px)"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

/**
 * The filter that makes glass "liquid". Only Chromium browsers (most Android phones) can use a
 * filter like this on what is behind an element; Safari and Firefox keep the blurred glass.
 */
const LiquidFilter = ({ size }: { size: LiquidSize | null }) => {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!("userAgentData" in navigator)) return;
    setSupported(true);
    document.documentElement.dataset.liquid = "true";
    return () => {
      delete document.documentElement.dataset.liquid;
    };
  }, []);

  if (!supported || !size) return null;
  return (
    <svg className="liquid-defs" aria-hidden="true" width="0" height="0">
      <filter id="liquid" colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
        <feImage href={rimMap(size)} x="0" y="0" width={size.width} height={size.height} preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={-BEND} xChannelSelector="R" yChannelSelector="B" result="bent" />
        <feGaussianBlur in="bent" stdDeviation="2.4" result="soft" />
        <feColorMatrix in="soft" type="saturate" values="1.7" />
      </filter>
    </svg>
  );
};

export default LiquidFilter;
