import NextLink from "next/link";
import type { ComponentProps } from "react";
import { getLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";

/** next/link for internal pages. Phones slide the new page in from the right. */
const Link = ({ href, ...rest }: ComponentProps<typeof NextLink>) => (
  <NextLink transitionTypes={["nav-forward"]} href={typeof href === "string" ? localizePath(getLocale(), href) : href} {...rest} />
);

export default Link;
