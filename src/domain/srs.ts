import {
  Rating,
  State,
  dateChrono,
  defineScheduler,
  schedulerDesiredRetentionMiddleware,
  schedulerLearningStepsMiddleware,
  schedulerMaximumIntervalMiddleware,
  schedulerMonotonicIntervalMiddleware,
  schedulerScheduledDaysMiddleware,
  schedulerStatsMiddleware,
  type Grade,
} from 'ts-fsrs';
import { FSRS6_DEFAULT_WEIGHTS, FSRS6Model } from 'ts-fsrs/models/fsrs-6';
import type {
  Card,
  CardSrsState,
  CardSrsStateName,
  RatingPreview,
  RatingValue,
  UndoSnapshot,
} from './types';

const MS_PER_MINUTE = 60_000;
const MS_PER_HOUR = 3_600_000;
const MS_PER_DAY = 86_400_000;

const RATING_LABELS: Record<RatingValue, RatingPreview['label']> = {
  1: 'Again',
  2: 'Hard',
  3: 'Good',
  4: 'Easy',
};

const schedulerDefinition = defineScheduler({
  model: FSRS6Model,
  chrono: dateChrono,
})
  .use(schedulerDesiredRetentionMiddleware)
  .use(schedulerStatsMiddleware)
  .use(schedulerScheduledDaysMiddleware)
  .use(schedulerLearningStepsMiddleware)
  .use(schedulerMaximumIntervalMiddleware)
  .use(schedulerMonotonicIntervalMiddleware);

const fsrsScheduler = schedulerDefinition.create({
  config: {
    weights: [...FSRS6_DEFAULT_WEIGHTS],
    enableShortTerm: true,
    numRelearningSteps: 1,
    fractionalDays: true,
    desiredRetention: 0.9,
    clearStatsOnForget: true,
    learningSteps: ['1m', '10m'],
    relearningSteps: ['10m'],
    graduatingInterval: 1,
    allowModelOverride: false,
    maximumInterval: 36_500,
  },
});

type SchedulerCardInput = Parameters<typeof fsrsScheduler.review>[0]['card'];
type SchedulerCardOutput = ReturnType<typeof fsrsScheduler.review>['card'];

function toFsrsState(state: CardSrsStateName): State {
  switch (state) {
    case 'New':
      return State.New;
    case 'Learning':
      return State.Learning;
    case 'Review':
      return State.Review;
    case 'Relearning':
      return State.Relearning;
  }
}

function fromFsrsState(state: State): CardSrsStateName {
  switch (state) {
    case State.New:
      return 'New';
    case State.Learning:
      return 'Learning';
    case State.Review:
      return 'Review';
    case State.Relearning:
      return 'Relearning';
  }
}

function toFsrsGrade(rating: RatingValue): Grade {
  switch (rating) {
    case 1:
      return Rating.Again;
    case 2:
      return Rating.Hard;
    case 3:
      return Rating.Good;
    case 4:
      return Rating.Easy;
  }
}

function toScheduleStatus(
  state: CardSrsStateName,
): SchedulerCardInput['scheduleStatus'] {
  switch (state) {
    case 'New':
      return 'new';
    case 'Learning':
      return 'learning';
    case 'Review':
      return 'review';
    case 'Relearning':
      return 'learning';
  }
}

function toSchedulerCard(srs: CardSrsState): SchedulerCardInput {
  return {
    state: toFsrsState(srs.state),
    scheduleStatus: toScheduleStatus(srs.state),
    dueAt: new Date(srs.dueAt),
    lastReviewAt: srs.lastReviewAt !== undefined ? new Date(srs.lastReviewAt) : null,
    stability: srs.stability,
    difficulty: srs.difficulty,
    reps: srs.reps,
    lapses: srs.lapses,
    scheduledDays: srs.scheduledDays,
    learningStep: srs.learningStep ?? 0,
  };
}

function fromSchedulerCard(
  card: SchedulerCardOutput,
  previousLastReviewAt: number | undefined,
  nowMs: number,
): CardSrsState {
  const elapsedDays =
    previousLastReviewAt !== undefined
      ? Math.max(0, (nowMs - previousLastReviewAt) / MS_PER_DAY)
      : 0;

  return {
    state: fromFsrsState(card.state),
    dueAt: card.dueAt.getTime(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsedDays,
    scheduledDays: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    lastReviewAt: card.lastReviewAt ? card.lastReviewAt.getTime() : nowMs,
    learningStep: card.learningStep,
  };
}

export function createInitialSrsState(nowMs: number = Date.now()): CardSrsState {
  const initial = fsrsScheduler.newCard({ now: new Date(nowMs) });
  return {
    state: fromFsrsState(initial.state),
    dueAt: initial.dueAt.getTime(),
    stability: initial.stability,
    difficulty: initial.difficulty,
    elapsedDays: 0,
    scheduledDays: initial.scheduledDays,
    reps: initial.reps,
    lapses: initial.lapses,
    learningStep: initial.learningStep,
  };
}

export function formatInterval(ms: number): string {
  if (!Number.isFinite(ms) || ms < MS_PER_MINUTE) {
    return '<1m';
  }
  if (ms < MS_PER_HOUR) {
    const minutes = Math.round(ms / MS_PER_MINUTE);
    return `${Math.max(1, minutes)}m`;
  }
  if (ms < MS_PER_DAY) {
    const hours = Math.round(ms / MS_PER_HOUR);
    return hours >= 24 ? '1d' : `${hours}h`;
  }
  const days = ms / MS_PER_DAY;
  if (days < 30) {
    return `${Math.round(days)}d`;
  }
  if (days < 365) {
    const months = Math.round(days / 30);
    return months >= 12 ? '1y' : `${months}mo`;
  }
  const years = Math.round((days / 365) * 10) / 10;
  return `${years}y`;
}

export function previewRatings(
  srs: CardSrsState,
  nowMs: number = Date.now(),
): Record<RatingValue, RatingPreview> {
  const schedulerCard = toSchedulerCard(srs);
  const nowDate = new Date(nowMs);
  const previews = {} as Record<RatingValue, RatingPreview>;

  for (const rating of [1, 2, 3, 4] as const) {
    const result = fsrsScheduler.review({
      card: schedulerCard,
      grade: toFsrsGrade(rating),
      now: nowDate,
    });
    const nextSrs = fromSchedulerCard(result.card, srs.lastReviewAt, nowMs);
    previews[rating] = {
      rating,
      label: RATING_LABELS[rating],
      intervalLabel: formatInterval(Math.max(0, nextSrs.dueAt - nowMs)),
      nextSrs,
    };
  }

  return previews;
}

export function reviewCardSrs(
  srs: CardSrsState,
  rating: RatingValue,
  nowMs: number = Date.now(),
): { nextSrs: CardSrsState; intervalLabel: string } {
  const result = fsrsScheduler.review({
    card: toSchedulerCard(srs),
    grade: toFsrsGrade(rating),
    now: new Date(nowMs),
  });
  const nextSrs = fromSchedulerCard(result.card, srs.lastReviewAt, nowMs);
  return {
    nextSrs,
    intervalLabel: formatInterval(Math.max(0, nextSrs.dueAt - nowMs)),
  };
}

export function createUndoSnapshot(card: Card, reviewLogId: string): UndoSnapshot {
  return {
    cardId: card.id,
    previousSrs: { ...card.srs },
    reviewLogId,
  };
}

export function applyUndoSnapshot(card: Card, snapshot: UndoSnapshot): Card {
  return {
    ...card,
    srs: { ...snapshot.previousSrs },
  };
}

export function isCardDue(srs: CardSrsState, nowMs: number = Date.now()): boolean {
  return srs.state !== 'New' && srs.dueAt <= nowMs;
}

export function isWeakCard(srs: CardSrsState, lastRating?: RatingValue): boolean {
  if (lastRating === 1 || lastRating === 2) {
    return true;
  }
  if (srs.state === 'New' || srs.state === 'Learning' || srs.state === 'Relearning') {
    return true;
  }
  return srs.lapses > 0 && srs.stability < 3;
}

export function isMasteredCard(srs: CardSrsState, lastRating?: RatingValue): boolean {
  return srs.state === 'Review' && !isWeakCard(srs, lastRating);
}
