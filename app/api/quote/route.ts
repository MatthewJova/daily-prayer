import { NextResponse } from "next/server";

import { fetchDailyQuote } from "@/lib/apps-script";

export const dynamic = "force-dynamic";

function todayInJakarta(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${value("year")}-${value("month")}-${value("day")}`;
}

export async function GET() {
  try {
    const quote = await fetchDailyQuote(todayInJakarta());

    return NextResponse.json(
      { quote },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error(
      "Gagal membaca kata penguat:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { quote: null, error: "Kata penguat belum bisa dimuat." },
      { status: 503 },
    );
  }
}
