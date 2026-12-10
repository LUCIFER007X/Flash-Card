import { describe, expect, it } from 'vitest';
import {
  applyUndoSnapshot,
  createInitialSrsState,
  createUndoSnapshot,
  formatInterval,
  isCardDue,
  isMasteredCard,
  isWeakCard,
  previewRatings,
  reviewCardSrs,
} from '@/domain/srs';
import type { Card } from '@/domain/types';

const BASE_NOW = Date.UTC(2026, 0, 1, 9, 0, 0);

function makeCard(overrides: Partial<Card> = {}): Card {
  return {
    id: 'card-1',
    languageId: 'jp',
    levelId: 'jp-n5',
    dayPackId: 'jp-n5-day-1',
    word: '水',
    reading: 'みず (mizu)',
    pos: 'n.',
    meaning: 'น้ำ',
    example: '水を飲みます。',
    exampleTrans: 'ดื่มน้ำ',
    srs: createInitialSrsState(BASE_NOW),
    createdAt: BASE_NOW,
    updatedAt: BASE_NOW,
    ...overrides,
  };
}

describe('domain/srs', () => {
  it('creates an initial New SRS state with zero reps and lapses', () => {
    const srs = createInitialSrsState(BASE_NOW);
    expect(srs.state).toBe('New');
    expect(srs.reps).toBe(0);
    expect(srs.lapses).toBe(0);
    expect(srs.dueAt).toBe(BASE_NOW);
    expect(isCardDue(srs, BASE_NOW)).toBe(false);
    expect(isWeakCard(srs)).toBe(true);
    expect(isMasteredCard(srs)).toBe(false);
  });

  it('previews all four FSRS ratings with monotonic due times and non-empty interval labels', () => {
    const initial = createInitialSrsState(BASE_NOW);
    const previews = previewRatings(initial, BASE_NOW);

    expect(previews[1].label).toBe('Again');
    expect(previews[2].label).toBe('Hard');
    expect(previews[3].label).toBe('Good');
    expect(previews[4].label).toBe('Easy');

    expect(previews[1].nextSrs.dueAt).toBeLessThanOrEqual(previews[2].nextSrs.dueAt);
    expect(previews[2].nextSrs.dueAt).toBeLessThanOrEqual(previews[3].nextSrs.dueAt);
    expect(previews[3].nextSrs.dueAt).toBeLessThanOrEqual(previews[4].nextSrs.dueAt);

    for (const r of [1, 2, 3, 4] as const) {
      expect(previews[r].intervalLabel.length).toBeGreaterThan(0);
      expect(previews[r].nextSrs.reps).toBe(1);
      expect(previews[r].nextSrs.lastReviewAt).toBe(BASE_NOW);
    }
  });

  it('advances a card from New -> Review on Easy and tracks lapses on Again after Review', () => {
    const initial = createInitialSrsState(BASE_NOW);
    const first = reviewCardSrs(initial, 4, BASE_NOW);
    expect(first.nextSrs.state).toBe('Review');
    expect(first.nextSrs.reps).toBe(1);
    expect(first.nextSrs.lapses).toBe(0);
    expect(first.nextSrs.stability).toBeGreaterThan(0);

    const later = first.nextSrs.dueAt + 60_000;
    expect(isCardDue(first.nextSrs, later)).toBe(true);

    const lapsed = reviewCardSrs(first.nextSrs, 1, later);
    expect(lapsed.nextSrs.lapses).toBe(1);
    expect(lapsed.nextSrs.state).toBe('Relearning');
    expect(isWeakCard(lapsed.nextSrs)).toBe(true);

    const recovered = reviewCardSrs(lapsed.nextSrs, 3, lapsed.nextSrs.dueAt + 1_000);
    expect(recovered.nextSrs.state).toBe('Review');
    expect(recovered.nextSrs.reps).toBe(3);
  });

  it('supports accurate Undo snapshots without mutating original state', () => {
    const card = makeCard();
    const snapshot = createUndoSnapshot(card, 'log-1');
    const { nextSrs } = reviewCardSrs(card.srs, 3, BASE_NOW);
    const updatedCard: Card = { ...card, srs: nextSrs };

    expect(updatedCard.srs.reps).toBe(1);

    const restored = applyUndoSnapshot(updatedCard, snapshot);
    expect(restored.srs).toEqual(card.srs);
    expect(restored.srs).not.toBe(snapshot.previousSrs);
  });

  it('classifies weak and mastered cards per specification', () => {
    const strongReview = {
      state: 'Review' as const,
      dueAt: BASE_NOW + 10 * 86_400_000,
      stability: 8.5,
      difficulty: 4.5,
      elapsedDays: 3,
      scheduledDays: 10,
      reps: 4,
      lapses: 0,
      lastReviewAt: BASE_NOW,
    };
    expect(isWeakCard(strongReview)).toBe(false);
    expect(isMasteredCard(strongReview)).toBe(true);

    // Recent Hard or Again marks card weak
    expect(isWeakCard(strongReview, 2)).toBe(true);
    expect(isMasteredCard(strongReview, 2)).toBe(false);

    // Lapsed with low stability < 3 is weak
    const fragileReview = { ...strongReview, lapses: 1, stability: 2.2 };
    expect(isWeakCard(fragileReview)).toBe(true);
    expect(isMasteredCard(fragileReview)).toBe(false);
  });

  it('formats intervals cleanly across minutes, hours, days, months, and years', () => {
    expect(formatInterval(20_000)).toBe('<1m');
    expect(formatInterval(60_000)).toBe('1m');
    expect(formatInterval(10 * 60_000)).toBe('10m');
    expect(formatInterval(6 * 3_600_000)).toBe('6h');
    expect(formatInterval(4 * 86_400_000)).toBe('4d');
    expect(formatInterval(60 * 86_400_000)).toBe('2mo');
    expect(formatInterval(400 * 86_400_000)).toBe('1.1y');
  });
});
