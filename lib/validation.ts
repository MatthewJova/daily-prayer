import type { PrayerInput } from "@/lib/types";

const bannedWords = [
  "anjing",
  "bangsat",
  "goblok",
  "tolol",
  "bego",
  "kampret",
  "bajingan",
  "fuck",
  "shit",
  "bitch",
  "idiot",
  "stupid",
  "spam",
  "http://",
  "https://",
  "www.",
];

export type ValidationResult =
  | { ok: true; value: PrayerInput; ignored?: boolean }
  | { ok: false; error: string };

function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
}

export function validatePrayerInput(
  payload: unknown,
  honeypot: unknown,
): ValidationResult {
  if (clean(honeypot)) {
    return {
      ok: true,
      ignored: true,
      value: { name: "Anonymous", prayer: "", isAnonymous: true },
    };
  }

  if (!payload || typeof payload !== "object") {
    return { ok: false, error: "Data doa tidak terbaca. Coba lagi, ya." };
  }

  const body = payload as Record<string, unknown>;
  const isAnonymous = body.isAnonymous === true;
  const name = isAnonymous ? "Anonymous" : clean(body.name);
  const prayer = clean(body.prayer);

  if (!isAnonymous && (name.length < 2 || name.length > 40)) {
    return { ok: false, error: "Nama sebaiknya 2–40 karakter, atau centang Anonymous." };
  }

  if (prayer.length < 10 || prayer.length > 500) {
    return { ok: false, error: "Tulis doa antara 10–500 karakter, ya." };
  }

  const lowered = prayer.toLowerCase();
  if (bannedWords.some((word) => lowered.includes(word))) {
    return { ok: false, error: "Ada kata yang tidak cocok untuk dibagikan. Coba ubah sedikit, ya." };
  }

  return { ok: true, value: { name, prayer, isAnonymous } };
}
