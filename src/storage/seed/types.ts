export interface SeedWordEntry {
  word: string;
  reading: string;
  pos: string;
  meaning: string;
  example: string;
  exampleTrans: string;
}

export interface SeedDayPackSpec {
  levelId: string;
  dayNumber: number;
  title: string;
  words: readonly SeedWordEntry[];
}
