export type Prayer = {
  id: string;
  name: string;
  prayer: string;
  isAnonymous: boolean;
  createdAt: string;
};

export type Verse = {
  text: string;
  reference: string;
  translation?: string;
};

export type PrayerInput = {
  name: string;
  prayer: string;
  isAnonymous: boolean;
};

export type DailyQuote = {
  text: string;
  topic: string;
};
