import { describe, expect, it } from 'vitest';
import {
  buildDailyRoutineQueue,
  buildDrillDayQueue,
  checkTypedAnswer,
  shuffleItems,
} from '@/domain/queue';
import { createInitialSrsState } from '@/domain/srs';
import type { Card, DayPack } from '@/domain/types';

const NOW = Date.UTC(2026, 0, 20, 9, 0, 0);

function makePack(dayNumber: number): DayPack {
  return {
    id: `en-a1-day-${dayNumber}`,
    languageId: 'en',
    levelId: 'en-a1',
    dayNumber,
    targetSize: 10,
    createdAt: NOW,
  };
}

function makeCard(
  id: string,
  dayPackId: string,
  overrides: Partial<Card['srs']> = {},
): Card {
  return {
    id,
    languageId: 'en',
    levelId: 'en-a1',
    dayPackId,
    word: id,
    reading: '',
    pos: 'n.',
    meaning: `meaning-${id}`,
    example: '',
    exampleTrans: '',
    srs: {
      ...createInitialSrsState(NOW),
      ...overrides,
    },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

describe('domain/queue', () => {
  it('handles empty deck gracefully', () => {
    const result = buildDailyRoutineQueue({
      levelCards: [],
      dayPacks: [],
      maxReviewsPerDay: 20,
      maxNewPerDay: 10,
      nowMs: NOW,
    });
    expect(result.cards).toEqual([]);
    expect(result.dueReviewCount).toBe(0);
    expect(result.newCardCount).toBe(0);
    expect(result.backlogWarning).toBe(false);
  });

  it('caps due reviews at maxReviewsPerDay, prioritizes most overdue, and fills new cards from earliest DayPack', () => {
    const packs = [makePack(2), makePack(1)];
    const dueCards = Array.from({ length: 5 }, (_, i) =>
      makeCard(`due-${i}`, 'en-a1-day-1', {
        state: 'Review',
        dueAt: NOW - (i + 1) * 3_600_000, // due-4 is most overdue
        stability: 5,
        reps: 2,
      }),
    );
    const futureCard = makeCard('future', 'en-a1-day-1', {
      state: 'Review',
      dueAt: NOW + 86_400_000,
      stability: 10,
      reps: 3,
    });
    const newDay2 = makeCard('new-d2', 'en-a1-day-2', { state: 'New' });
    const newDay1A = makeCard('new-d1-a', 'en-a1-day-1', { state: 'New' });
    const newDay1B = makeCard('new-d1-b', 'en-a1-day-1', { state: 'New' });

    const queue = buildDailyRoutineQueue({
      levelCards: [...dueCards, futureCard, newDay2, newDay1A, newDay1B],
      dayPacks: packs,
      maxReviewsPerDay: 3,
      maxNewPerDay: 2,
      nowMs: NOW,
    });

    expect(queue.dueReviewCount).toBe(3);
    expect(queue.totalDueReviewsAvailable).toBe(5);
    expect(queue.cappedReviewOverflow).toBe(2);
    expect(queue.backlogWarning).toBe(true);
    expect(queue.newCardCount).toBe(2);
    expect(queue.cards.map((c) => c.id)).toEqual([
      'due-4',
      'due-3',
      'due-2',
      'new-d1-a',
      'new-d1-b',
    ]);
  });

  it('builds Drill by Day queue for both all and weak-only modes', () => {
    const cards = [
      makeCard('c1', 'en-a1-day-1', { state: 'Review', stability: 12, reps: 4 }),
      makeCard('c2', 'en-a1-day-1', { state: 'Learning', stability: 0.5, reps: 1 }),
      makeCard('c3', 'en-a1-day-1', { state: 'New' }),
    ];

    expect(buildDrillDayQueue({ dayCards: cards, mode: 'all' })).toHaveLength(3);
    expect(
      buildDrillDayQueue({ dayCards: cards, mode: 'weak' }).map((c) => c.id),
    ).toEqual(['c2', 'c3']);
  });

  it('checks typed answers case-insensitively for English and strictly for JP/KR', () => {
    expect(
      checkTypedAnswer({ input: '  Resilient  ', expected: 'resilient', languageCode: 'EN' })
        .isCorrect,
    ).toBe(true);
    expect(
      checkTypedAnswer({ input: 'water', expected: 'waters', languageCode: 'EN' }).isCorrect,
    ).toBe(false);
    expect(
      checkTypedAnswer({ input: '  食べる　', expected: '食べる', languageCode: 'JP' }).isCorrect,
    ).toBe(true);
    expect(
      checkTypedAnswer({ input: 'たべる', expected: '食べる', languageCode: 'JP' }).isCorrect,
    ).toBe(false);
    expect(
      checkTypedAnswer({ input: ' 감사하다 ', expected: '감사하다', languageCode: 'KR' })
        .isCorrect,
    ).toBe(true);
  });

  it('matches bilingual meaning segments when acceptSegments is enabled', () => {
    expect(
      checkTypedAnswer({
        input: 'น้ำ',
        expected: 'น้ำ · water',
        languageCode: 'TH',
        acceptSegments: true,
      }).isCorrect,
    ).toBe(true);
    expect(
      checkTypedAnswer({
        input: 'Water',
        expected: 'น้ำ · water',
        languageCode: 'TH',
        acceptSegments: true,
      }).isCorrect,
    ).toBe(true);
    expect(
      checkTypedAnswer({
        input: 'fire',
        expected: 'น้ำ · water',
        languageCode: 'TH',
        acceptSegments: true,
      }).isCorrect,
    ).toBe(false);
  });

  it('shuffles items without mutating input or dropping elements', () => {
    const source = ['a', 'b', 'c', 'd', 'e'];
    const shuffled = shuffleItems(source, () => 0);
    expect(source).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(shuffled).toHaveLength(source.length);
    expect([...shuffled].sort()).toEqual(source);
    expect(shuffled).not.toEqual(source);
  });
});
