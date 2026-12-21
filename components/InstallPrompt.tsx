"use client";

import { useEffect, useState } from "react";

import { CloseIcon, SparkleIcon } from "@/components/Icons";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export default function InstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [visible, setVisible] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;

    if (isStandalone) {
      setInstalled(true);
      return;
    }

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setPromptEvent(null);
      setVisible(false);
      setInstalled(true);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    setVisible(true);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (installed || !visible) return null;

  const install = async () => {
    if (!promptEvent) {
      setShowGuide(true);
      return;
    }

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
    } catch {
      setShowGuide(true);
    } finally {
      setPromptEvent(null);
      setVisible(false);
    }
  };

  return (
    <div
      role="status"
      className="fixed inset-x-3 bottom-16 z-40 mx-auto max-w-md sm:inset-x-auto sm:bottom-6 sm:left-6 sm:right-auto sm:mx-0"
    >
      <div className="card-soft flex items-center gap-3 rounded-2xl p-3 shadow-xl">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <SparkleIcon className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold leading-tight">
            Pasang Your Prayer
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Buka lebih cepat dan bisa dibaca saat offline.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void install()}
          className="btn-primary shrink-0 px-4 py-2 text-xs"
        >
          {promptEvent ? "Install" : "Cara pasang"}
        </button>
        <button
          type="button"
          aria-label="Tutup"
          onClick={() => setVisible(false)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-subtle hover:text-primary"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      {showGuide && (
        <p className="mt-2 rounded-xl bg-card px-4 py-3 text-xs leading-relaxed text-primary">
          Chrome: buka menu browser, lalu pilih “Install Your Prayer” atau
          “Add to Home screen”. Safari: tombol Bagikan, lalu “Add to Home
          Screen”.
        </p>
      )}
    </div>
  );
}
