"use client";

import { useEffect, useState } from "react";

/** Screens scrolled before the button appears. */
const SHOW_AFTER_SCREENS = 1.5;

/** Round "back to top" button for the long prize lists. Hidden until the visitor has scrolled down. */
const BackToTop = ({ label }: { label: string }) => {
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const onScroll = () => setShown(window.scrollY > window.innerHeight * SHOW_AFTER_SCREENS);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      className="to-top"
      data-shown={shown}
      aria-label={label}
      title={label}
      tabIndex={shown ? 0 : -1}
      onClick={() => window.scrollTo({ top: 0 })}
    >
      <span aria-hidden="true">↑</span>
    </button>
  );
};

export default BackToTop;
