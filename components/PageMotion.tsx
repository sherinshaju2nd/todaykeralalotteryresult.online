"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

const MOTION = { "nav-forward": "nav-forward", "nav-back": "nav-back", default: "nav-fade" };

/** Slides between pages on phones, like screens of an app (styles in app/app.css). */
const PageMotion = ({ children }: { children: ReactNode }) => (
  <ViewTransition key={usePathname()} enter={MOTION} exit={MOTION} default="none">
    {children}
  </ViewTransition>
);

export default PageMotion;
