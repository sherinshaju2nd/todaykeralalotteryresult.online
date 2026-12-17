import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE } from "@/lib/i18n/config";
import { splitLocale } from "@/lib/i18n/paths";

/**
 * Every page is rendered by app/[lang]/... English URLs carry no prefix, so they are rewritten
 * to /en/... internally; /ml/..., /ta/... and the other languages pass straight through.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // English lives at the root: /en/... would duplicate it, so it redirects to the unprefixed URL.
  if (pathname === `/${DEFAULT_LOCALE}` || pathname.startsWith(`/${DEFAULT_LOCALE}/`)) {
    const target = new URL(pathname.slice(DEFAULT_LOCALE.length + 1) || "/", request.url);
    target.search = search;
    return NextResponse.redirect(target, 308);
  }

  const { locale, path } = splitLocale(pathname);
  if (locale !== DEFAULT_LOCALE) return NextResponse.next();

  const target = request.nextUrl.clone();
  target.pathname = path === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${path}`;
  return NextResponse.rewrite(target);
}

export const config = {
  // Everything except Next internals, API routes and files with an extension (sitemap.xml, images).
  matcher: ["/((?!_next/|api/|[^?]*\\.[A-Za-z0-9]+$).*)"],
};
