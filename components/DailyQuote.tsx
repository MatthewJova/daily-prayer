"use client";

import { useEffect, useState } from "react";

import type { DailyQuote as DailyQuoteType } from "@/lib/types";

type DailyQuoteProps = {
  fallback: string;
};

export default function DailyQuote({ fallback }: DailyQuoteProps) {
  const [quote, setQuote] = useState<DailyQuoteType | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/quote", { cache: "no-store" })
      .then((response) => {
        if (!response.ok) throw new Error("Gagal memuat kata penguat");
        return response.json() as Promise<{ quote?: DailyQuoteType }>;
      })
      .then((data) => {
        if (active && data.quote) setQuote(data.quote);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <div className="text-xs font-semibold uppercase tracking-[0.16em] text-accent">
        Kata penguat hari ini{quote?.topic ? ` · ${quote.topic}` : ""}
      </div>
      <p className="relative mt-5 text-lg leading-relaxed sm:text-xl">
        “{quote?.text ?? fallback}”
      </p>
    </>
  );
}
