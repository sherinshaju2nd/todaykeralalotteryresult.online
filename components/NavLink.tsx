"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { splitLocale } from "@/lib/i18n/paths";

const trimSlash = (path: string): string => path.replace(/\/+$/, "") || "/";

/**
 * Navigation link that marks itself as the current page (aria-current). `href` is already in
 * the page language.
 * The current page is read in the browser after load: English URLs are rewritten on the server,
 * so the server-side path would not match what the visitor sees.
 */
const NavLink = ({ href, children }: { href: string; children: ReactNode }) => {
  const pathname = usePathname();
  const [active, setActive] = useState(false);

  useEffect(() => {
    const here = trimSlash(splitLocale(window.location.pathname).path);
    const target = trimSlash(splitLocale(href).path);
    setActive(target === "/" ? here === "/" : here === target || here.startsWith(`${target}/`));
  }, [pathname, href]);

  return (
    <NextLink href={href} aria-current={active ? "page" : undefined}>
      {children}
    </NextLink>
  );
};

export default NavLink;
