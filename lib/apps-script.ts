import type { DailyQuote, Prayer, PrayerInput, PrayerResult } from "@/lib/types";

function endpoint(): string {
  return process.env.APPS_SCRIPT_URL?.trim() ?? "";
}

export function isAppScriptConfigured(): boolean {
  return endpoint().length > 0;
}

function parsePrayer(raw: unknown): Prayer | null {
  if (!raw || typeof raw !== "object") return null;

  const item = raw as Record<string, unknown>;
  const prayer = typeof item.prayer === "string" ? item.prayer.trim() : "";
  if (!prayer) return null;

  const name =
    typeof item.name === "string" && item.name.trim()
      ? item.name.trim()
      : "Anonymous";

  return {
    id: typeof item.id === "string" ? item.id : "",
    name,
    prayer,
    isAnonymous: item.isAnonymous === true,
    createdAt: typeof item.createdAt === "string" ? item.createdAt : "",
  };
}

export async function fetchRandomPrayer(
  seenIds: readonly string[],
  date: string,
): Promise<PrayerResult> {
  const url = endpoint();
  if (!url) return { prayer: null, date, reset: false };

  const target = new URL(url);
  if (seenIds.length) target.searchParams.set("seen", seenIds.join(","));
  if (date) target.searchParams.set("date", date);

  const response = await fetch(target, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Apps Script belum bisa dibaca (${response.status})`);
  }

  const data = (await response.json()) as {
    prayer?: unknown;
    date?: unknown;
    reset?: unknown;
    error?: string;
  };
  if (data.error) throw new Error(data.error);

  return {
    prayer: parsePrayer(data.prayer),
    date: typeof data.date === "string" ? data.date : date,
    reset: data.reset === true,
  };
}

export async function fetchDailyQuote(date: string): Promise<DailyQuote | null> {
  const url = endpoint();
  if (!url) return null;

  const target = new URL(url);
  target.searchParams.set("kind", "quote");
  target.searchParams.set("date", date);

  const response = await fetch(target, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Kata penguat belum bisa dibaca (${response.status})`);
  }

  const data = (await response.json()) as {
    quote?: unknown;
    error?: string;
  };
  if (data.error) throw new Error(data.error);

  if (!data.quote || typeof data.quote !== "object") return null;

  const item = data.quote as Record<string, unknown>;
  const text = typeof item.text === "string" ? item.text.trim() : "";
  if (!text) return null;

  return {
    text,
    topic:
      typeof item.topic === "string" && item.topic.trim()
        ? item.topic.trim()
        : "daily",
  };
}

export async function submitPrayer(input: PrayerInput): Promise<void> {
  const url = endpoint();
  if (!url) throw new Error("Apps Script belum dikonfigurasi");

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      name: input.name,
      prayer: input.prayer,
      isAnonymous: input.isAnonymous,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  };

  if (!response.ok || data.ok !== true) {
    throw new Error(data.error ?? "Doa belum tersimpan di spreadsheet.");
  }
}
