"use client";

import { useEffect, useRef, useState } from "react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import { localizePath, splitLocale } from "@/lib/i18n/paths";

/**
 * Language menu. Rendered on the server with links to each language's homepage; once the page is
 * open in the browser the links are pointed at the same page in each language. It closes on a
 * press outside it and on Escape.
 */
const LanguageSwitcher = ({ current, label }: { current: Locale; label: string }) => {
  const [path, setPath] = useState("/");
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    setPath(`${splitLocale(window.location.pathname).path}${window.location.search}`);
  }, []);

  // A menu should close when the visitor presses elsewhere or hits Escape.
  useEffect(() => {
    const close = () => menu.current?.removeAttribute("open");
    const onPointerDown = ({ target }: PointerEvent) => {
      if (target instanceof Node && !menu.current?.contains(target)) close();
    };
    const onKeyDown = ({ key }: KeyboardEvent) => {
      if (key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <details className="lang-switch" ref={menu}>
      <summary aria-label={label}>{LOCALE_META[current].nativeName}</summary>
      <ul>
        {LOCALES.map((locale) => (
          <li key={locale}>
            <a
              href={localizePath(locale, path)}
              hrefLang={LOCALE_META[locale].hreflang}
              lang={LOCALE_META[locale].hreflang}
              aria-current={locale === current ? "true" : undefined}
            >
              {LOCALE_META[locale].nativeName}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
};

export default LanguageSwitcher;
