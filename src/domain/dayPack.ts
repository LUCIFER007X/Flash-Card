import { isCardDue, isMasteredCard, isWeakCard } from './srs';
import type { Card, DayPack, DayPackStats, DayPackStatus, RatingValue } from './types';

export const MIN_WORDS_PER_DAY_PACK = 5;
export const MAX_WORDS_PER_DAY_PACK = 20;
export const DEFAULT_WORDS_PER_DAY_PACK = 10;

export function clampWordsPerDayPack(size: number): number {
  if (!Number.isFinite(size)) {
    return DEFAULT_WORDS_PER_DAY_PACK;
  }
  const rounded = Math.round(size);
  return Math.min(MAX_WORDS_PER_DAY_PACK, Math.max(MIN_WORDS_PER_DAY_PACK, rounded));
}

export function buildDayPackId(levelId: string, dayNumber: number): string {
  return `${levelId}-day-${dayNumber}`;
}

export interface PlanDayPackAssignmentsInput {
  languageId: string;
  levelId: string;
  existingPacks: DayPack[];
  existingCardCountsByPackId: Record<string, number>;
  newWordCount: number;
  wordsPerDayPack: number;
  targetDayPackId?: string;
  nowMs?: number;
}

export interface PlanDayPackAssignmentsResult {
  newPacksToCreate: DayPack[];
  assignedDayPackIds: string[];
}

export function planDayPackAssignments(
  input: PlanDayPackAssignmentsInput,
): PlanDayPackAssignmentsResult {
  const {
    languageId,
    levelId,
    existingPacks,
    existingCardCountsByPackId,
    newWordCount,
    targetDayPackId,
    nowMs = Date.now(),
  } = input;

  if (newWordCount <= 0) {
    return { newPacksToCreate: [], assignedDayPackIds: [] };
  }

  if (targetDayPackId) {
    return {
      newPacksToCreate: [],
      assignedDayPackIds: Array.from({ length: newWordCount }, () => targetDayPackId),
    };
  }

  const packSize = clampWordsPerDayPack(input.wordsPerDayPack);
  const sortedPacks = [...existingPacks].sort((a, b) => a.dayNumber - b.dayNumber);

  const assignedDayPackIds: string[] = [];
  const newPacksToCreate: DayPack[] = [];
  let remaining = newWordCount;

  // Fill the latest existing DayPack up to packSize before creating new DayPacks.
  const latestPack = sortedPacks[sortedPacks.length - 1];
  if (latestPack) {
    const currentCount = existingCardCountsByPackId[latestPack.id] ?? 0;
    const capacityLeft = Math.max(0, packSize - currentCount);
    const fillCount = Math.min(remaining, capacityLeft);
    for (let i = 0; i < fillCount; i++) {
      assignedDayPackIds.push(latestPack.id);
    }
    remaining -= fillCount;
  }

  let nextDayNumber = latestPack ? latestPack.dayNumber + 1 : 1;
  while (remaining > 0) {
    const dayPack: DayPack = {
      id: buildDayPackId(levelId, nextDayNumber),
      languageId,
      levelId,
      dayNumber: nextDayNumber,
      targetSize: packSize,
      createdAt: nowMs + newPacksToCreate.length,
    };
    newPacksToCreate.push(dayPack);

    const chunkCount = Math.min(remaining, packSize);
    for (let i = 0; i < chunkCount; i++) {
      assignedDayPackIds.push(dayPack.id);
    }
    remaining -= chunkCount;
    nextDayNumber += 1;
  }

  return { newPacksToCreate, assignedDayPackIds };
}

export function selectWeakCardsInPack(
  cardsInPack: Card[],
  lastRatingByCardId: Record<string, RatingValue> = {},
): Card[] {
  return cardsInPack.filter((card) => isWeakCard(card.srs, lastRatingByCardId[card.id]));
}

export function computeDayPackStats(
  dayPack: DayPack,
  cardsInPack: Card[],
  lastRatingByCardId: Record<string, RatingValue> = {},
  nowMs: number = Date.now(),
): DayPackStats {
  const totalCards = cardsInPack.length;
  let masteredCount = 0;
  let weakCount = 0;
  let dueCount = 0;
  let startedCount = 0;

  for (const card of cardsInPack) {
    const lastRating = lastRatingByCardId[card.id];
    if (card.srs.reps > 0 || card.srs.state !== 'New') {
      startedCount += 1;
    }
    if (isMasteredCard(card.srs, lastRating)) {
      masteredCount += 1;
    }
    if (isWeakCard(card.srs, lastRating)) {
      weakCount += 1;
    }
    if (isCardDue(card.srs, nowMs)) {
      dueCount += 1;
    }
  }

  let status: DayPackStatus;
  if (totalCards === 0 || startedCount === 0) {
    status = 'not-started';
  } else if (masteredCount === totalCards) {
    status = 'mastered';
  } else {
    status = 'in-progress';
  }

  return {
    dayPack,
    totalCards,
    masteredCount,
    weakCount,
    dueCount,
    status,
  };
}
