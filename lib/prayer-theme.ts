export type PrayerThemeKey =
  | "anxiety"
  | "fear"
  | "lonely"
  | "grief"
  | "tired"
  | "hope"
  | "general";

export type PrayerTheme = {
  key: PrayerThemeKey;
  label: string;
  keywords: string[];
};

export const prayerThemes: readonly PrayerTheme[] = [
  {
    key: "anxiety",
    label: "Cemas",
    keywords: ["cemas", "gelisah", "khawatir", "kuatir", "panik", "sesak", "deg-degan", "pikiran berlari"],
  },
  {
    key: "fear",
    label: "Takut",
    keywords: ["takut", "ketakutan", "gentar", "waswas", "ngeri", "fobia"],
  },
  {
    key: "lonely",
    label: "Kesepian",
    keywords: ["kesepian", "sepi", "sunyi", "sendiri", "sendirian", "tidak ada yang", "tanpa teman"],
  },
  {
    key: "grief",
    label: "Duka",
    keywords: ["duka", "sedih", "rindu", "kehilangan", "menangis", "berduka", "peringatan"],
  },
  {
    key: "tired",
    label: "Lelah",
    keywords: ["lelah", "capek", "letih", "pegal", "bosan", "kehabisan", "tenaga habis"],
  },
  {
    key: "hope",
    label: "Harap",
    keywords: ["harap", "berharap", "syukur", "bersyukur", "percaya", "semangat", "kuat", "terang"],
  },
  {
    key: "general",
    label: "Umum",
    keywords: [],
  },
];

export function detectPrayerTheme(text: string): PrayerThemeKey {
  const lowered = text.toLowerCase();

  for (const theme of prayerThemes) {
    if (theme.key === "general") continue;
    if (theme.keywords.some((keyword) => lowered.includes(keyword))) {
      return theme.key;
    }
  }

  return "general";
}

export function prayerThemeLabel(key: PrayerThemeKey): string {
  return prayerThemes.find((theme) => theme.key === key)?.label ?? "Umum";
}
