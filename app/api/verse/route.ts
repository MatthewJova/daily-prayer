import { NextResponse } from "next/server";

import { fetchOnlineVerse } from "@/lib/bible-api";
import { verses } from "@/lib/verses";

const allowedReferences = new Set(verses.map((verse) => verse.reference));

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("ref")?.trim() ?? "";

  if (!reference || !allowedReferences.has(reference)) {
    return NextResponse.json(
      { error: "Referensi ayat tidak dikenal." },
      { status: 400 },
    );
  }

  try {
    const verse = await fetchOnlineVerse(reference);
    if (!verse) {
      return NextResponse.json(
        { error: "Ayat tidak ditemukan di terjemahan AYT." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { verse },
      {
        headers: {
          "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
        },
      },
    );
  } catch (error) {
    console.error(
      "Gagal membaca ayat dari API:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Ayat belum bisa dimuat." },
      { status: 503 },
    );
  }
}
