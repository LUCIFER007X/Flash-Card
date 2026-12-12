import { describe, expect, it } from 'vitest';
import { computeStudyStats } from '@/domain/stats';
import type { RatingValue, ReviewLog, StudyMode } from '@/domain/types';

let seq = 0;

function makeLog(
  reviewedAt: number,
  rating: RatingValue = 3,
  mode: StudyMode = 'flip',
): ReviewLog {
  seq += 1;
  return {
    id: `rev-${seq}`,
    cardId: `card-${seq}`,
    levelId: 'jp-n5',
    dayPackId: 'jp-n5-day-1',
    rating,
    mode,
    reviewedAt,
  };
}

function localTime(
  year: number,
  month: number, // 1-12
  day: number,
  hour = 12,
  minute = 0,
): number {
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime();
}

describe('domain/stats computeStudyStats', () => {
  const nowMs = localTime(2026, 5, 20, 14, 30);

  it('returns clean zero defaults and 14 empty days when reviewLogs is empty', () => {
    const stats = computeStudyStats([], nowMs);

    expect(stats.todayCount).toBe(0);
    expect(stats.currentStreakDays).toBe(0);
    expect(stats.longestStreakDays).toBe(0);
    expect(stats.accuracy30d).toBeNull();
    expect(stats.last14Days).toHaveLength(14);
    expect(stats.last14Days[0]?.dateKey).toBe('2026-05-07');
    expect(stats.last14Days[13]?.dateKey).toBe('2026-05-20');
    expect(stats.last14Days.every((d) => d.count === 0 && d.level === 0)).toBe(true);
    expect(stats.last14Days[13]?.label).toBe('20 พ.ค.');
  });

  it('counts only reviews occurring on the local calendar day of nowMs for todayCount', () => {
    const logs = [
      makeLog(localTime(2026, 5, 19, 23, 59)),
      makeLog(localTime(2026, 5, 20, 0, 1)),
      makeLog(localTime(2026, 5, 20, 9, 15)),
      makeLog(localTime(2026, 5, 20, 14, 29), 4, 'listen'),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.todayCount).toBe(3);
  });

  it('computes currentStreakDays ending today across consecutive days and deduplicates same-day reviews', () => {
    const logs = [
      makeLog(localTime(2026, 5, 17, 20, 0)),
      makeLog(localTime(2026, 5, 18, 8, 0)),
      makeLog(localTime(2026, 5, 18, 21, 0)),
      makeLog(localTime(2026, 5, 19, 10, 0)),
      makeLog(localTime(2026, 5, 20, 7, 30)),
      makeLog(localTime(2026, 5, 20, 12, 0)),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.currentStreakDays).toBe(4);
    expect(stats.longestStreakDays).toBe(4);
    expect(stats.todayCount).toBe(2);
  });

  it('keeps currentStreakDays active when the latest review was yesterday', () => {
    const logs = [
      makeLog(localTime(2026, 5, 17, 11, 0)),
      makeLog(localTime(2026, 5, 18, 11, 0)),
      makeLog(localTime(2026, 5, 19, 18, 45)),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.todayCount).toBe(0);
    expect(stats.currentStreakDays).toBe(3);
    expect(stats.longestStreakDays).toBe(3);
  });

  it('resets currentStreakDays to 0 on a broken gap while preserving longestStreakDays', () => {
    const logs = [
      // Earlier 5-day streak: May 1..5
      makeLog(localTime(2026, 5, 1, 10, 0)),
      makeLog(localTime(2026, 5, 2, 10, 0)),
      makeLog(localTime(2026, 5, 3, 10, 0)),
      makeLog(localTime(2026, 5, 4, 10, 0)),
      makeLog(localTime(2026, 5, 5, 10, 0)),
      // Recent 2-day streak ending 2 days ago (May 17..18) — gap on May 19 & May 20
      makeLog(localTime(2026, 5, 17, 10, 0)),
      makeLog(localTime(2026, 5, 18, 10, 0)),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.currentStreakDays).toBe(0);
    expect(stats.longestStreakDays).toBe(5);
  });

  it('tracks longestStreakDays separately from a shorter current streak across month boundaries', () => {
    const logs = [
      // 4-day streak crossing April -> May
      makeLog(localTime(2026, 4, 29, 10, 0)),
      makeLog(localTime(2026, 4, 30, 10, 0)),
      makeLog(localTime(2026, 5, 1, 10, 0)),
      makeLog(localTime(2026, 5, 2, 10, 0)),
      // Current 2-day streak
      makeLog(localTime(2026, 5, 19, 10, 0)),
      makeLog(localTime(2026, 5, 20, 10, 0)),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.currentStreakDays).toBe(2);
    expect(stats.longestStreakDays).toBe(4);
  });

  it('computes accuracy30d as rounded percentage of rating >= 3 within last 30 days and excludes older logs', () => {
    const logs = [
      // 40 days ago (should be excluded from accuracy30d)
      makeLog(localTime(2026, 4, 10, 10, 0), 1),
      makeLog(localTime(2026, 4, 10, 10, 5), 1),
      // Within 30 days: 2 passing (ratings 3, 4) out of 3 total (rating 2 fails) => 67%
      makeLog(localTime(2026, 5, 10, 10, 0), 2),
      makeLog(localTime(2026, 5, 18, 10, 0), 3),
      makeLog(localTime(2026, 5, 20, 10, 0), 4),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.accuracy30d).toBe(67);
  });

  it('returns null accuracy30d when all reviews are older than 30 days', () => {
    const logs = [
      makeLog(localTime(2026, 3, 1, 10, 0), 4),
      makeLog(localTime(2026, 3, 2, 10, 0), 3),
    ];

    const stats = computeStudyStats(logs, nowMs);
    expect(stats.accuracy30d).toBeNull();
    expect(stats.longestStreakDays).toBe(2);
    expect(stats.currentStreakDays).toBe(0);
  });

  it('builds last14Days chronologically with accurate counts and 0..3 activity levels', () => {
    const logs: ReviewLog[] = [];
    // 13 days ago (May 7): 1 review -> level 1
    logs.push(makeLog(localTime(2026, 5, 7, 9, 0), 3));
    // 5 days ago (May 15): 5 reviews -> level 1
    for (let i = 0; i < 5; i += 1) {
      logs.push(makeLog(localTime(2026, 5, 15, 9, i), 3));
    }
    // 2 days ago (May 18): 6 reviews -> level 2
    for (let i = 0; i < 6; i += 1) {
      logs.push(makeLog(localTime(2026, 5, 18, 9, i), 3));
    }
    // Yesterday (May 19): 15 reviews -> level 2
    for (let i = 0; i < 15; i += 1) {
      logs.push(makeLog(localTime(2026, 5, 19, 9, i), 4));
    }
    // Today (May 20): 16 reviews -> level 3
    for (let i = 0; i < 16; i += 1) {
      logs.push(makeLog(localTime(2026, 5, 20, 9, i), 4));
    }
    // 14 days ago (May 6): outside last14Days window
    logs.push(makeLog(localTime(2026, 5, 6, 9, 0), 3));

    const stats = computeStudyStats(logs, nowMs);

    expect(stats.last14Days).toHaveLength(14);
    expect(stats.last14Days[0]).toEqual({
      dateKey: '2026-05-07',
      label: '7 พ.ค.',
      count: 1,
      level: 1,
    });
    expect(stats.last14Days[1]).toEqual({
      dateKey: '2026-05-08',
      label: '8 พ.ค.',
      count: 0,
      level: 0,
    });
    expect(stats.last14Days[8]).toEqual({
      dateKey: '2026-05-15',
      label: '15 พ.ค.',
      count: 5,
      level: 1,
    });
    expect(stats.last14Days[11]).toEqual({
      dateKey: '2026-05-18',
      label: '18 พ.ค.',
      count: 6,
      level: 2,
    });
    expect(stats.last14Days[12]).toEqual({
      dateKey: '2026-05-19',
      label: '19 พ.ค.',
      count: 15,
      level: 2,
    });
    expect(stats.last14Days[13]).toEqual({
      dateKey: '2026-05-20',
      label: '20 พ.ค.',
      count: 16,
      level: 3,
    });
  });
});
