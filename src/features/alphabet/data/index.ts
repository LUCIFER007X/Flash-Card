import type { LanguageAlphabetSystem } from '../types';
import { EN_ALPHABET } from './en';
import { JP_ALPHABET } from './jp';
import { KR_ALPHABET } from './kr';
import { ZH_ALPHABET } from './zh';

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
