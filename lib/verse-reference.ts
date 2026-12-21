export type VerseReference = {
  bookId: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
};

const BOOK_IDS: Record<string, string> = {
  kejadian: "GEN",
  keluaran: "EXO",
  imamat: "LEV",
  bilangan: "NUM",
  ulangan: "DEU",
  yosua: "JOS",
  "hakim-hakim": "JDG",
  rut: "RUT",
  "1 samuel": "1SA",
  "2 samuel": "2SA",
  "1 raja-raja": "1KI",
  "2 raja-raja": "2KI",
  "1 tawarikh": "1CH",
  "2 tawarikh": "2CH",
  ezra: "EZR",
  nehemia: "NEH",
  ester: "EST",
  ayub: "JOB",
  mazmur: "PSA",
  amsal: "PRO",
  pengkhotbah: "ECC",
  "kidung agung": "SNG",
  yesaya: "ISA",
  yeremia: "JER",
  ratapan: "LAM",
  yehezkiel: "EZK",
  daniel: "DAN",
  hosea: "HOS",
  yoel: "JOL",
  amos: "AMO",
  obaja: "OBA",
  yunus: "JON",
  mikha: "MIC",
  nahum: "NAM",
  habakuk: "HAB",
  zefanya: "ZEP",
  hagai: "HAG",
  zakharia: "ZEC",
  maleakhi: "MAL",
  matius: "MAT",
  markus: "MRK",
  lukas: "LUK",
  yohanes: "JHN",
  "kisah para rasul": "ACT",
  roma: "ROM",
  "1 korintus": "1CO",
  "2 korintus": "2CO",
  galatia: "GAL",
  efesus: "EPH",
  filipi: "PHP",
  kolose: "COL",
  "1 tesalonika": "1TH",
  "2 tesalonika": "2TH",
  "1 timotius": "1TI",
  "2 timotius": "2TI",
  titus: "TIT",
  filemon: "PHM",
  ibrani: "HEB",
  yakobus: "JAS",
  "1 petrus": "1PE",
  "2 petrus": "2PE",
  "1 yohanes": "1JN",
  "2 yohanes": "2JN",
  "3 yohanes": "3JN",
  yudas: "JUD",
  wahyu: "REV",
};

export function parseVerseReference(reference: string): VerseReference | null {
  const match = reference.trim().match(/^(.+?)\s+(\d+):(\d+)(?:\s*-\s*(\d+))?$/);
  if (!match) return null;

  const [, name, chapterRaw, startRaw, endRaw] = match;
  const bookId = BOOK_IDS[name.trim().toLowerCase()];
  if (!bookId) return null;

  const chapter = Number(chapterRaw);
  const verseStart = Number(startRaw);
  const verseEnd = endRaw ? Number(endRaw) : verseStart;

  if (
    !Number.isInteger(chapter) ||
    chapter < 1 ||
    !Number.isInteger(verseStart) ||
    verseStart < 1 ||
    !Number.isInteger(verseEnd) ||
    verseEnd < verseStart
  ) {
    return null;
  }

  return { bookId, chapter, verseStart, verseEnd };
}
