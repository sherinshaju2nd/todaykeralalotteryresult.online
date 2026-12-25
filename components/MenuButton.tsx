"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export interface MenuLabels {
  open: string;
  close: string;
}

/**
 * Phone menu button. It only flips `data-menu-open` on the header; the stylesheet shows the menu
 * panel from that. The menu closes on a link press, a new page, a press outside the header and
 * Escape. On wider screens the button is hidden and the links are always shown.
 */
const MenuButton = ({ labels, controls }: { labels: MenuLabels; controls: string }) => {
  const pathname = usePathname();
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const header = button.current?.closest<HTMLElement>("header");
    if (!header) return;
    header.dataset.menuOpen = String(open);
    if (!open) return;

    const onPointerDown = ({ target }: PointerEvent) => {
      // The dimmed page behind the sheet is part of the header itself.
      if (target === header || (target instanceof Node && !header.contains(target))) setOpen(false);
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    // A link to the page already open changes no address, so close on the press itself.
    const onClick = ({ target }: MouseEvent) => {
      if (target instanceof Element && target.closest(`#${controls} a`)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    header.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      header.removeEventListener("click", onClick);
    };
  }, [open, controls]);

  return (
    <button
      ref={button}
      type="button"
      className="menu-btn"
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? labels.close : labels.open}
      onClick={() => setOpen((value) => !value)}
    >
      <span className="menu-icon" aria-hidden="true" />
    </button>
  );
};

export default MenuButton;
