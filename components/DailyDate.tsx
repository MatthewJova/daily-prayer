"use client";

import { useEffect, useState } from "react";

export default function DailyDate({ fallback }: { fallback: string }) {
  const [date, setDate] = useState(fallback);

  useEffect(() => {
    const update = () => {
      const parts = new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date());

      setDate(parts);
    };

    update();
    const timer = setInterval(update, 60_000);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
      Doa harian · {date}
    </p>
  );
}
