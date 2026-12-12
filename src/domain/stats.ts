import type { ReviewLog } from './types';

export type ActivityLevel = 0 | 1 | 2 | 3;

export interface DailyActivityPoint {
  dateKey: string;
  label: string;
  count: number;
  level: ActivityLevel;
}

export interface StudyStats {
  todayCount: number;
  currentStreakDays: number;
  longestStreakDays: number;
  accuracy30d: number | null;
  last14Days: DailyActivityPoint[];
}

const MS_PER_DAY = 86_400_000;
const ACCURACY_WINDOW_DAYS = 30;
const ACTIVITY_WINDOW_DAYS = 14;

const THAI_SHORT_MONTHS = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
] as const;

function toLocalDayIndex(ms: number): number {
  const d = new Date(ms);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / MS_PER_DAY);
}

function formatDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatThaiShortDate(monthIndex: number, day: number): string {
  return `${day} ${THAI_SHORT_MONTHS[monthIndex] ?? ''}`;
}

function toActivityLevel(count: number): ActivityLevel {
  if (count <= 0) return 0;
  if (count <= 5) return 1;
  if (count <= 15) return 2;
  return 3;
}

export function computeStudyStats(
  reviewLogs: readonly ReviewLog[],
  nowMs: number = Date.now(),
): StudyStats {
  const nowDate = new Date(nowMs);
  const nowYear = nowDate.getFullYear();
  const nowMonth = nowDate.getMonth();
  const nowDay = nowDate.getDate();
  const todayIndex = toLocalDayIndex(nowMs);
  const accuracyCutoffMs = nowMs - ACCURACY_WINDOW_DAYS * MS_PER_DAY;

  const countsByDayIndex = new Map<number, number>();
  let total30d = 0;
  let passed30d = 0;

  for (const log of reviewLogs) {
    if (!Number.isFinite(log.reviewedAt)) {
      continue;
    }

    const dayIdx = toLocalDayIndex(log.reviewedAt);
    if (dayIdx <= todayIndex) {
      countsByDayIndex.set(dayIdx, (countsByDayIndex.get(dayIdx) ?? 0) + 1);
    }

    if (log.reviewedAt >= accuracyCutoffMs && dayIdx <= todayIndex) {
      total30d += 1;
      if (log.rating >= 3) {
        passed30d += 1;
      }
    }
  }

  const todayCount = countsByDayIndex.get(todayIndex) ?? 0;

  let currentStreakDays = 0;
  const streakStart =
    todayCount > 0
      ? todayIndex
      : countsByDayIndex.has(todayIndex - 1)
        ? todayIndex - 1
        : null;

  if (streakStart !== null) {
    let cursor = streakStart;
    while (countsByDayIndex.has(cursor)) {
      currentStreakDays += 1;
      cursor -= 1;
    }
  }

  const activeDayIndices = Array.from(countsByDayIndex.keys()).sort((a, b) => a - b);
  let longestStreakDays = 0;
  let runningStreak = 0;
  let prevIndex: number | null = null;

  for (const dayIdx of activeDayIndices) {
    if (prevIndex !== null && dayIdx === prevIndex + 1) {
      runningStreak += 1;
    } else {
      runningStreak = 1;
    }
    if (runningStreak > longestStreakDays) {
      longestStreakDays = runningStreak;
    }
    prevIndex = dayIdx;
  }

  const accuracy30d =
    total30d === 0 ? null : Math.round((passed30d / total30d) * 100);

  const last14Days: DailyActivityPoint[] = [];
  for (let offset = ACTIVITY_WINDOW_DAYS - 1; offset >= 0; offset -= 1) {
    const dayDate = new Date(nowYear, nowMonth, nowDay - offset);
    const dayIdx = todayIndex - offset;
    const count = countsByDayIndex.get(dayIdx) ?? 0;
    last14Days.push({
      dateKey: formatDateKey(
        dayDate.getFullYear(),
        dayDate.getMonth(),
        dayDate.getDate(),
      ),
      label: formatThaiShortDate(dayDate.getMonth(), dayDate.getDate()),
      count,
      level: toActivityLevel(count),
    });
  }

  return {
    todayCount,
    currentStreakDays,
    longestStreakDays,
    accuracy30d,
    last14Days,
  };
}
