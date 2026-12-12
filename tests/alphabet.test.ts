import { describe, expect, it } from 'vitest';
import { buildQuizQuestion } from '@/features/alphabet/data';
import type { AlphabetEntry } from '@/features/alphabet/types';

function makeEntries(count: number): AlphabetEntry[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `entry-${i}`,
    symbol: `S${i}`,
    romanization: `r${i}`,
    thaiHint: `t${i}`,
    ttsText: `S${i}`,
    kind: 'consonant',
  }));
}

describe('features/alphabet/buildQuizQuestion', () => {
  it('always returns 4 distinct choices even when pool size is a multiple of 5', () => {
    for (const total of [6, 11, 16, 26]) {
      const entries = makeEntries(total);
      for (let seed = 1; seed <= 5; seed += 1) {
        const q = buildQuizQuestion(entries, seed);
        expect(q).not.toBeNull();
        expect(q!.choices).toHaveLength(4);
        const ids = new Set(q!.choices.map((c) => c.id));
        expect(ids.size).toBe(4);
        expect(ids.has(q!.target.id)).toBe(true);
      }
    }
  });
});
