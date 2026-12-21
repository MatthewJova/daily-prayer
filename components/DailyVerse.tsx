"use client";

import { useEffect, useRef, useState } from "react";

import { verseForToday } from "@/lib/daily-verse";
import type { Verse } from "@/lib/types";

export default function DailyVerse({ fallback }: { fallback: Verse }) {
  const [verse, setVerse] = useState<Verse>(fallback);
  const lastReference = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const update = () => {
      const next = verseForToday();
      setVerse(next);

      if (lastReference.current === next.reference) return;
      lastReference.current = next.reference;

      fetch(`/api/verse?ref=${encodeURIComponent(next.reference)}`, {
        signal: controller.signal,
      })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { verse?: Verse } | null) => {
          if (!active || !data?.verse?.text) return;
          setVerse(data.verse);
        })
        .catch(() => {
          // Teks lokal tetap dipakai kalau API tidak tersedia.
        });
    };

    update();
    const timer = setInterval(update, 60_000);

    return () => {
      active = false;
      controller.abort();
      clearInterval(timer);
    };
  }, []);

  return (
    <>
      <blockquote className="mt-5 font-serif text-[17px] leading-[1.8] text-primary sm:text-[19px]">
        “{verse.text}”
      </blockquote>
      <p className="mt-6 text-sm font-semibold text-accent">
        — {verse.reference}
      </p>
      {verse.translation && (
        <p className="mt-1 text-[11px] text-muted">
          <a
            href="https://ebible.org/Scriptures/details.php?id=indayt"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-muted/40 underline-offset-2"
          >
            Alkitab Yang Terbuka (AYT)
          </a>
        </p>
      )}
    </>
  );
}
