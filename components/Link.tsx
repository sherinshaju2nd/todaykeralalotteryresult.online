import NextLink from "next/link";
import type { ComponentProps } from "react";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";

/** next/link that keeps the visitor in their language: "/yesterday" becomes "/ml/yesterday" on a Malayalam page. */
const Link = ({ href, ...rest }: ComponentProps<typeof NextLink>) => (
  <NextLink href={typeof href === "string" ? localizePath(getLocale(), href) : href} {...rest} />
);

export default Link;
