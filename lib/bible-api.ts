import { parseVerseReference } from "@/lib/verse-reference";

const BASE_URL = "https://bible.helloao.org/api";
const TRANSLATION_ID = "ind_ayt";
const TRANSLATION_NAME = "AYT";
const REVALIDATE_SECONDS = 86_400;

type ChapterContent = {
  type?: string;
  number?: number;
  content?: unknown[];
};

type ChapterResponse = {
  chapter?: {
    content?: ChapterContent[];
  };
};

export type OnlineVerse = {
  reference: string;
  text: string;
  translation: string;
};

function verseText(content: unknown[]): string {
  let text = "";

  for (const part of content) {
    if (typeof part === "string") {
      text += part;
      continue;
    }

    if (!part || typeof part !== "object") continue;

    const item = part as { text?: unknown; lineBreak?: boolean };
    if (typeof item.text === "string" && item.text) {
      if (text && !/\s$/.test(text)) text += " ";
      text += item.text;
    } else if (item.lineBreak && text && !/\s$/.test(text)) {
      text += " ";
    }
  }

  return text.replace(/\s+/g, " ").trim();
}

export async function fetchOnlineVerse(reference: string): Promise<OnlineVerse | null> {
  const parsed = parseVerseReference(reference);
  if (!parsed) return null;

  const url = `${BASE_URL}/${TRANSLATION_ID}/${parsed.bookId}/${parsed.chapter}.json`;
  const response = await fetch(url, { next: { revalidate: REVALIDATE_SECONDS } });
  if (!response.ok) {
    throw new Error(`Ayat belum bisa dibaca dari API (${response.status})`);
  }

  const data = (await response.json()) as ChapterResponse;
  const verses = (data.chapter?.content ?? [])
    .filter(
      (block) =>
        block.type === "verse" &&
        typeof block.number === "number" &&
        block.number >= parsed.verseStart &&
        block.number <= parsed.verseEnd &&
        Array.isArray(block.content),
    )
    .sort((a, b) => (a.number ?? 0) - (b.number ?? 0))
    .map((block) => verseText(block.content ?? []))
    .filter(Boolean);

  if (verses.length === 0) return null;

  return {
    reference,
    text: verses.join(" "),
    translation: TRANSLATION_NAME,
  };
}
