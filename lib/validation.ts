import type { PrayerInput } from "@/lib/types";

const bannedWords = [
  "anjing",
  "anjeng",
  "bangsat",
  "bangsad",
  "goblok",
  "goblog",
  "tolol",
  "bego",
  "kampret",
  "bajingan",
  "brengsek",
  "biadab",
  "bejad",
  "bodoh",
  "dungu",
  "cacat",
  "fuck",
  "shit",
  "bitch",
  "bastard",
  "asshole",
  "damn",
  "idiot",
  "stupid",
  "moron",
  "wtf",
  "spam",
];

const bannedFragments = ["http", "www"];

export type ValidationResult =
  | { ok: true; value: PrayerInput; ignored?: boolean }
  | { ok: false; error: string };

function clean(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();
}

function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/0/g, "o")
    .replace(/1/g, "i")
    .replace(/3/g, "e")
    .replace(/4/g, "a")
    .replace(/5/g, "s")
    .replace(/(.)\1{2,}/g, "$1")
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Dipakai server (otoritas) dan form (petunjuk langsung). */
export function findBannedWord(value: string): string | null {
  const text = normalize(value);
  if (!text) return null;

  for (const word of bannedWords) {
    const spaced = word.split("").join("\\s*");
    const pattern = new RegExp(`(?:^|[^a-z])${spaced}(?:$|[^a-z])`);
    if (pattern.test(text)) return word;
  }

  if (bannedFragments.some((fragment) => text.includes(fragment))) {
    return "tautan";
  }

  return null;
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

  if (findBannedWord(prayer) || (!isAnonymous && findBannedWord(name))) {
    return {
      ok: false,
      error: "Ada kata yang tidak cocok untuk dibagikan. Coba ubah sedikit, ya.",
    };
  }

  return { ok: true, value: { name, prayer, isAnonymous } };
}
