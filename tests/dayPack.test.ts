import { describe, expect, it } from 'vitest';
import {
  clampWordsPerDayPack,
  computeDayPackStats,
  planDayPackAssignments,
  selectWeakCardsInPack,
} from '@/domain/dayPack';
import { createInitialSrsState } from '@/domain/srs';
import type { Card, DayPack } from '@/domain/types';

const NOW = Date.UTC(2026, 0, 10, 9, 0, 0);

function makePack(dayNumber: number): DayPack {
  return {
    id: `jp-n5-day-${dayNumber}`,
    languageId: 'jp',
    levelId: 'jp-n5',
    dayNumber,
    targetSize: 10,
    createdAt: NOW,
  };
}

function makeCard(id: string, dayPackId: string, state: Card['srs']['state'], stability = 0): Card {
  return {
    id,
    languageId: 'jp',
    levelId: 'jp-n5',
    dayPackId,
    word: `word-${id}`,
    reading: '',
    pos: 'n.',
    meaning: `meaning-${id}`,
    example: '',
    exampleTrans: '',
    srs: {
      ...createInitialSrsState(NOW),
      state,
      stability,
      reps: state === 'New' ? 0 : 3,
      dueAt: state === 'Review' ? NOW + 86_400_000 : NOW - 1000,
    },
    createdAt: NOW,
    updatedAt: NOW,
  };
}

describe('domain/dayPack', () => {
  it('clamps wordsPerDayPack between 5 and 20 with default 10 for invalid input', () => {
    expect(clampWordsPerDayPack(2)).toBe(5);
    expect(clampWordsPerDayPack(10)).toBe(10);
    expect(clampWordsPerDayPack(25)).toBe(20);
    expect(clampWordsPerDayPack(Number.NaN)).toBe(10);
  });

  it('splits 25 imported words into 10 / 10 / 5 across 3 new DayPacks when level is empty', () => {
    const plan = planDayPackAssignments({
      languageId: 'jp',
      levelId: 'jp-n5',
      existingPacks: [],
      existingCardCountsByPackId: {},
      newWordCount: 25,
      wordsPerDayPack: 10,
      nowMs: NOW,
    });

    expect(plan.newPacksToCreate).toHaveLength(3);
    expect(plan.newPacksToCreate.map((p) => p.dayNumber)).toEqual([1, 2, 3]);
    expect(plan.assignedDayPackIds).toHaveLength(25);

    const counts = plan.assignedDayPackIds.reduce<Record<string, number>>((acc, id) => {
      acc[id] = (acc[id] ?? 0) + 1;
      return acc;
    }, {});
    expect(Object.values(counts)).toEqual([10, 10, 5]);
  });

  it('fills an existing partially-full DayPack before creating the next DayPack', () => {
    const day1 = makePack(1);
    const plan = planDayPackAssignments({
      languageId: 'jp',
      levelId: 'jp-n5',
      existingPacks: [day1],
      existingCardCountsByPackId: { [day1.id]: 6 },
      newWordCount: 7,
      wordsPerDayPack: 10,
      nowMs: NOW,
    });

    expect(plan.newPacksToCreate).toHaveLength(1);
    expect(plan.newPacksToCreate[0]?.dayNumber).toBe(2);
    expect(plan.assignedDayPackIds.slice(0, 4)).toEqual([day1.id, day1.id, day1.id, day1.id]);
    expect(plan.assignedDayPackIds.slice(4)).toEqual([
      'jp-n5-day-2',
      'jp-n5-day-2',
      'jp-n5-day-2',
    ]);
  });

  it('assigns all new words to targetDayPackId when explicitly requested', () => {
    const day1 = makePack(1);
    const plan = planDayPackAssignments({
      languageId: 'jp',
      levelId: 'jp-n5',
      existingPacks: [day1],
      existingCardCountsByPackId: { [day1.id]: 10 },
      newWordCount: 3,
      wordsPerDayPack: 10,
      targetDayPackId: day1.id,
      nowMs: NOW,
    });

    expect(plan.newPacksToCreate).toHaveLength(0);
    expect(plan.assignedDayPackIds).toEqual([day1.id, day1.id, day1.id]);
  });

  it('returns empty plan when newWordCount is 0', () => {
    const plan = planDayPackAssignments({
      languageId: 'jp',
      levelId: 'jp-n5',
      existingPacks: [],
      existingCardCountsByPackId: {},
      newWordCount: 0,
      wordsPerDayPack: 10,
      nowMs: NOW,
    });
    expect(plan.newPacksToCreate).toEqual([]);
    expect(plan.assignedDayPackIds).toEqual([]);
  });

  it('computes DayPack status and filters weak cards accurately', () => {
    const day1 = makePack(1);
    const emptyStats = computeDayPackStats(day1, [], {}, NOW);
    expect(emptyStats.status).toBe('not-started');

    const newOnly = [makeCard('c1', day1.id, 'New'), makeCard('c2', day1.id, 'New')];
    expect(computeDayPackStats(day1, newOnly, {}, NOW).status).toBe('not-started');

    const mixed = [
      makeCard('c1', day1.id, 'Review', 10),
      makeCard('c2', day1.id, 'Learning', 0.5),
      makeCard('c3', day1.id, 'Review', 7),
    ];
    const mixedStats = computeDayPackStats(day1, mixed, { c3: 1 }, NOW);
    expect(mixedStats.status).toBe('in-progress');
    expect(mixedStats.masteredCount).toBe(1);
    expect(mixedStats.weakCount).toBe(2);
    expect(selectWeakCardsInPack(mixed, { c3: 1 }).map((c) => c.id)).toEqual(['c2', 'c3']);

    const allMastered = [
      makeCard('c1', day1.id, 'Review', 10),
      makeCard('c2', day1.id, 'Review', 12),
    ];
    const masteredStats = computeDayPackStats(day1, allMastered, { c1: 3, c2: 4 }, NOW);
    expect(masteredStats.status).toBe('mastered');
    expect(masteredStats.weakCount).toBe(0);
  });
});
