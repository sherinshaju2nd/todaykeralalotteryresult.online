"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };

/** "Install app" in the menu. Shown only where the browser offers to install the site. */
const InstallButton = ({ label }: { label: string }) => {
  const [offer, setOffer] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onOffer = (event: Event) => {
      event.preventDefault();
      setOffer(event as InstallEvent);
    };
    const onInstalled = () => setOffer(null);
    window.addEventListener("beforeinstallprompt", onOffer);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onOffer);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!offer) return null;
  const install = async () => {
    try {
      await offer.prompt();
    } catch (err: unknown) {
      console.warn("[install]", err instanceof Error ? err.message : String(err));
    } finally {
      setOffer(null);
    }
  };
  return (
    <button type="button" className="install-btn" onClick={() => void install()}>
      {label}
    </button>
  );
};

export default InstallButton;
