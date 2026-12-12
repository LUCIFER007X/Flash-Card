import type { AlphabetEntry, LanguageAlphabetSystem } from '../types';
import { EN_ALPHABET } from './en';
import { JP_ALPHABET } from './jp';
import { KR_ALPHABET } from './kr';
import { ZH_ALPHABET } from './zh';

export interface AlphabetQuizQuestion {
  target: AlphabetEntry;
  choices: AlphabetEntry[];
}

export function buildQuizQuestion(
  entries: readonly AlphabetEntry[],
  seed: number,
): AlphabetQuizQuestion | null {
  if (entries.length < 2) return null;
  const targetIdx = Math.abs(seed * 7 + 3) % entries.length;
  const target = entries[targetIdx]!;

  const pool = entries.filter((e) => e.id !== target.id);
  const picked: AlphabetEntry[] = [target];
  const choiceCount = Math.min(4, entries.length);
  // Use a stride co-prime with pool.length so multiples of 5 never collapse onto repeated indices.
  const stride = pool.length % 5 === 0 ? 1 : 5;

  for (let i = 0; i < pool.length && picked.length < choiceCount; i += 1) {
    const idx = (seed * 13 + i * stride + 1) % pool.length;
    const candidate = pool[idx];
    if (candidate && !picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
  }

  const rotateBy = seed % picked.length;
  const choices = [...picked.slice(rotateBy), ...picked.slice(0, rotateBy)];

  return { target, choices };
}

const ALPHABET_BY_LANG_ID: Record<string, LanguageAlphabetSystem> = {
  jp: JP_ALPHABET,
  en: EN_ALPHABET,
  kr: KR_ALPHABET,
  zh: ZH_ALPHABET,
};

export function getAlphabetSystemForLanguage(
  languageId: string,
  languageCode?: string,
): LanguageAlphabetSystem | null {
  const byId = ALPHABET_BY_LANG_ID[languageId.toLowerCase()];
  if (byId) return byId;
  if (languageCode) {
    const byCode = ALPHABET_BY_LANG_ID[languageCode.toLowerCase()];
    if (byCode) return byCode;
  }
  return null;
}
