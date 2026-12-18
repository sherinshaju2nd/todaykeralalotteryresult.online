import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, REMOVED_LOCALES } from "@/lib/i18n/config";

/**
 * Every page is rendered by app/[lang]/... and public URLs carry no prefix, so they are rewritten
 * to /en/... internally. The site is English only: /en/... and the old language prefixes
 * (/ml/..., /ta/..., /hi/..., /te/..., /kn/..., /bn/...) 308-redirect to the unprefixed URL.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, first = "", ...rest] = pathname.split("/");

  if (first === DEFAULT_LOCALE || (REMOVED_LOCALES as readonly string[]).includes(first)) {
    const target = new URL(`/${rest.join("/")}`, request.url);
    target.search = search;
    return NextResponse.redirect(target, 308);
  }

  const target = request.nextUrl.clone();
  target.pathname = pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;
  return NextResponse.rewrite(target);
}

export const config = {
  // Everything except Next internals, API routes and files with an extension (sitemap.xml, images).
  matcher: ["/((?!_next/|api/|[^?]*\\.[A-Za-z0-9]+$).*)"],
};
