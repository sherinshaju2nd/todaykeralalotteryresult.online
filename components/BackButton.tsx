"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";

type NavigationApi = { canGoBack?: boolean };

/** Back arrow of the app bar: the previous page of this site if there is one, else the page above. */
const BackButton = ({ href, label }: { href: string; label: string }) => {
  const router = useRouter();
  const onClick = (event: MouseEvent) => {
    const { navigation } = window as Window & { navigation?: NavigationApi };
    if (!navigation?.canGoBack) return;
    event.preventDefault();
    router.back();
  };
  return (
    <NextLink className="app-back" href={href} prefetch={false} transitionTypes={["nav-back"]} aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
    </NextLink>
  );
};

export default BackButton;
