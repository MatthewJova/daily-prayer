import { pickDaily } from "@/lib/daily";
import type { Verse } from "@/lib/types";
import { verses } from "@/lib/verses";

/** Tanggal kalender Asia/Jakarta dalam bentuk YYYY-MM-DD. */
export function jakartaCalendarDate(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${value("year")}-${value("month")}-${value("day")}`;
}

/** Ayat lokal untuk hari ini — sumber yang sama dengan halaman utama. */
export function verseForToday(date: Date = new Date()): Verse {
  return pickDaily(verses, new Date(`${jakartaCalendarDate(date)}T00:00:00Z`));
}

/**
 * Ayat yang benar-benar ditampilkan web: teks AYT dari API bila tersedia,
 * otherwise teks lokal. Dipakai bersama DailyVerse dan notifikasi harian.
 */
export async function resolveDailyVerse(
  signal?: AbortSignal,
): Promise<Verse> {
  const fallback = verseForToday();

  try {
    const response = await fetch(
      `/api/verse?ref=${encodeURIComponent(fallback.reference)}`,
      { signal },
    );
    if (!response.ok) return fallback;

    const data = (await response.json()) as { verse?: Verse };
    if (data.verse?.text) {
      return {
        ...data.verse,
        translation: data.verse.translation ?? fallback.translation,
      };
    }
  } catch {
    // Teks lokal tetap dipakai kalau API tidak tersedia.
  }

  return fallback;
}
