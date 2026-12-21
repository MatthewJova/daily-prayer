"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { BellIcon } from "@/components/Icons";
import { jakartaCalendarDate, resolveDailyVerse } from "@/lib/daily-verse";

const STORAGE_KEY = "prayer-verse-notification";
const LAST_KEY = "prayer-verse-notified";
const OFFSET = 7 * 60 * 60 * 1000; // Asia/Jakarta, UTC+7
const DAY = 24 * 60 * 60 * 1000;

function millisecondsUntilMorning(): number {
  const now = Date.now();
  const jakarta = new Date(now + OFFSET);
  jakarta.setUTCHours(7, 0, 0, 0);
  let target = jakarta.getTime() - OFFSET;
  if (target <= now) target += DAY;
  return target - now;
}

export default function DailyVerseNotifier() {
  const [enabled, setEnabled] = useState(false);
  const [note, setNote] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const send = useCallback(async () => {
    const verse = await resolveDailyVerse();
    const text =
      verse.text.length > 140
        ? `${verse.text.slice(0, 139).trimEnd()}…`
        : verse.text;
    const options: NotificationOptions = {
      body: `${text}\n— ${verse.reference}`,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: "daily-verse",
    };

    try {
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        const notification = new Notification("Ayat harian · Daily Prayer", options);
        notification.onclick = () => {
          window.focus();
          window.location.href = "/";
          notification.close();
        };
      } else if (typeof navigator !== "undefined" && navigator.serviceWorker) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification("Ayat harian · Daily Prayer", options);
      }
      localStorage.setItem(LAST_KEY, jakartaCalendarDate());
    } catch {
      setNote("Notifikasi tidak bisa dikirim di perangkat ini.");
    }
  }, []);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void send().finally(schedule);
    }, millisecondsUntilMorning());
  }, [send]);

  useEffect(() => {
    let active = true;
    const saved =
      typeof localStorage !== "undefined" &&
      localStorage.getItem(STORAGE_KEY) === "on";

    if (
      saved &&
      typeof Notification !== "undefined" &&
      Notification.permission === "granted"
    ) {
      if (active) setEnabled(true);
      schedule();
    } else if (saved) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Abaikan penyimpanan yang tidak tersedia.
      }
    }

    return () => {
      active = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [schedule]);

  const toggle = async () => {
    if (typeof Notification === "undefined") {
      setNote("Browser ini belum mendukung notifikasi.");
      return;
    }
    if (Notification.permission === "denied") {
      setNote("Izin diblokir. Aktifkan lewat pengaturan browser.");
      return;
    }

    if (enabled) {
      try {
        localStorage.setItem(STORAGE_KEY, "off");
      } catch {
        // Abaikan penyimpanan yang tidak tersedia.
      }
      setEnabled(false);
      if (timer.current) clearTimeout(timer.current);
      setNote("Notifikasi ayat harian dimatikan.");
      return;
    }

    const permission =
      Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();

    if (permission !== "granted") {
      setNote("Izin notifikasi belum diberikan.");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, "on");
    } catch {
      // Abaikan penyimpanan yang tidak tersedia.
    }
    setEnabled(true);
    setNote("Aktif. Contoh notifikasi dikirim sekarang.");
    void send().finally(schedule);
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void toggle()}
        aria-label={
          enabled
            ? "Matikan notifikasi ayat harian"
            : "Aktifkan notifikasi ayat harian"
        }
        title={
          enabled
            ? "Matikan notifikasi ayat harian"
            : "Aktifkan notifikasi ayat harian"
        }
        className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-card transition hover:bg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          enabled ? "text-accent" : "text-muted"
        }`}
      >
        <BellIcon className="h-5 w-5" />
        {enabled && (
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-accent" />
        )}
      </button>
      {note && (
        <p className="max-w-[190px] text-right text-[10px] leading-tight text-muted">
          {note}
        </p>
      )}
    </div>
  );
}
