"use client";
import { useEffect, useState } from "react";
import { DownloadIcon } from "@/components/icons";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function isIos(): boolean {
  const ua = navigator.userAgent;
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPad|iPhone|iPod/.test(ua) || iPadOs;
}

export function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    setInstalled(isStandalone());
    setIos(isIos());

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
      setShowHelp(false);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (deferred) {
      await deferred.prompt();
      await deferred.userChoice;
      setDeferred(null);
      return;
    }
    setShowHelp((value) => !value); // iOS / browsers without the install prompt
  }

  // Already running as an installed app, or the browser can't install it.
  if (installed || (!deferred && !ios)) return null;

  return (
    <div className="relative">
      <button type="button" onClick={install} className="btn btn-nav" title="Install this app">
        <DownloadIcon />
        <span className="hidden sm:inline">Install App</span>
      </button>
      {showHelp ? (
        <div
          role="dialog"
          className="absolute right-0 z-20 mt-2 w-72 rounded-md border border-[var(--border)] bg-[var(--surface)] p-4 text-sm text-[var(--text-muted)] shadow-soft"
        >
          <p className="font-semibold text-[var(--text-primary)]">Install on iPhone / iPad</p>
          <ol className="mt-2 list-decimal pl-5 leading-6">
            <li>Open this page in Safari.</li>
            <li>Tap the Share button.</li>
            <li>Choose &ldquo;Add to Home Screen&rdquo;.</li>
          </ol>
        </div>
      ) : null}
    </div>
  );
}
