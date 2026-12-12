export type AlphabetEntryKind =
  | 'vowel'
  | 'consonant'
  | 'syllable'
  | 'final'
  | 'tone'
  | 'combo';

export interface AlphabetEntry {
  id: string;
  symbol: string;
  secondarySymbol?: string;
  romanization: string;
  thaiHint: string;
  kind: AlphabetEntryKind;
  ttsText: string;
  note?: string;
  example?: {
    word: string;
    reading: string;
    meaning: string;
  };
}

export interface AlphabetSection {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  columns?: 4 | 5 | 6;
  entries: readonly AlphabetEntry[];
}

export interface LanguageAlphabetSystem {
  languageId: string;
  title: string;
  subtitle: string;
  sections: readonly AlphabetSection[];
}
