import { selectWeakCardsInPack } from './dayPack';
import { isCardDue } from './srs';
import type { Card, DailyRoutineQueue, DayPack, RatingValue } from './types';

export interface BuildDailyRoutineQueueInput {
  levelCards: Card[];
  dayPacks: DayPack[];
  maxReviewsPerDay: number;
  maxNewPerDay: number;
  nowMs?: number;
}

export function buildDailyRoutineQueue(
  input: BuildDailyRoutineQueueInput,
): DailyRoutineQueue {
  const { levelCards, dayPacks, nowMs = Date.now() } = input;
  const maxReviews = Math.max(0, Math.floor(input.maxReviewsPerDay));
  const maxNew = Math.max(0, Math.floor(input.maxNewPerDay));

  const dayNumberByPackId = new Map<string, number>();
  for (const pack of dayPacks) {
    dayNumberByPackId.set(pack.id, pack.dayNumber);
  }

  // 1. Due review/learning/relearning cards sorted by most overdue first, then lowest stability
  const allDueReviews = levelCards
    .filter((card) => isCardDue(card.srs, nowMs))
    .sort((a, b) => {
      if (a.srs.dueAt !== b.srs.dueAt) {
        return a.srs.dueAt - b.srs.dueAt;
      }
      if (a.srs.stability !== b.srs.stability) {
        return a.srs.stability - b.srs.stability;
      }
      return a.createdAt - b.createdAt;
    });

  const cappedReviews = allDueReviews.slice(0, maxReviews);

  // 2. New cards ordered by earliest DayPack number first, then creation order
  const newCards = levelCards
    .filter((card) => card.srs.state === 'New')
    .sort((a, b) => {
      const dayA = dayNumberByPackId.get(a.dayPackId) ?? Number.MAX_SAFE_INTEGER;
      const dayB = dayNumberByPackId.get(b.dayPackId) ?? Number.MAX_SAFE_INTEGER;
      if (dayA !== dayB) {
        return dayA - dayB;
      }
      return a.createdAt - b.createdAt;
    })
    .slice(0, maxNew);

  const totalDueReviewsAvailable = allDueReviews.length;
  const cappedReviewOverflow = Math.max(0, totalDueReviewsAvailable - cappedReviews.length);

  return {
    cards: [...cappedReviews, ...newCards],
    dueReviewCount: cappedReviews.length,
    totalDueReviewsAvailable,
    newCardCount: newCards.length,
    cappedReviewOverflow,
    backlogWarning: cappedReviewOverflow > 0,
  };
}

export interface BuildDrillDayQueueInput {
  dayCards: Card[];
  mode: 'all' | 'weak';
  lastRatingByCardId?: Record<string, RatingValue>;
}

export function buildDrillDayQueue(input: BuildDrillDayQueueInput): Card[] {
  const { dayCards, mode, lastRatingByCardId = {} } = input;
  const ordered = [...dayCards].sort((a, b) => a.createdAt - b.createdAt);
  if (mode === 'all') {
    return ordered;
  }
  return selectWeakCardsInPack(ordered, lastRatingByCardId);
}

export function shuffleItems<T>(
  items: readonly T[],
  random: () => number = Math.random,
): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
  }
  return copy;
}

export interface CheckTypedAnswerInput {
  input: string;
  expected: string;
  languageCode: string;
  acceptSegments?: boolean;
}

export interface CheckTypedAnswerResult {
  isCorrect: boolean;
  normalizedInput: string;
  normalizedExpected: string;
}

function normalizeWhitespace(value: string): string {
  return value
    .replace(/\u3000/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

export function checkTypedAnswer(params: CheckTypedAnswerInput): CheckTypedAnswerResult {
  const code = params.languageCode.trim().toUpperCase();
  const baseInput = normalizeWhitespace(params.input);
  const baseExpected = normalizeWhitespace(params.expected);

  const isCaseInsensitive = code !== 'JP' && code !== 'KR';
  const normalizedInput = isCaseInsensitive ? baseInput.toLowerCase() : baseInput;
  const normalizedExpected = isCaseInsensitive ? baseExpected.toLowerCase() : baseExpected;

  const isExact =
    normalizedExpected.length > 0 && normalizedInput === normalizedExpected;
  // Bilingual meanings use " · " (e.g. "น้ำ · water"); accept any non-empty segment when enabled.
  const isSegmentMatch =
    !isExact &&
    Boolean(params.acceptSegments) &&
    normalizedInput.length > 0 &&
    normalizedExpected.includes('·') &&
    normalizedExpected
      .split('·')
      .some((segment) => segment.trim() === normalizedInput);

  return {
    isCorrect: isExact || isSegmentMatch,
    normalizedInput,
    normalizedExpected,
  };
}
