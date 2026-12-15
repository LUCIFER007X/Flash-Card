import type { ActivityLevel, StudyStats } from '@/domain/stats';
import { NumberTicker } from './NumberTicker';

export interface StudyStatsBarProps {
  stats: StudyStats;
  className?: string;
}

const BAR_STYLE_BY_LEVEL: Record<
  ActivityLevel,
  { height: string; backgroundColor: string; opacity: number }
> = {
  0: {
    height: '4px',
    backgroundColor: 'var(--border-hairline)',
    opacity: 0.9,
  },
  1: {
    height: '8px',
    backgroundColor: 'var(--accent-primary)',
    opacity: 0.42,
  },
  2: {
    height: '13px',
    backgroundColor: 'var(--accent-primary)',
    opacity: 0.72,
  },
  3: {
    height: '18px',
    backgroundColor: 'var(--accent-primary)',
    opacity: 1,
  },
};

export function StudyStatsBar({ stats, className = '' }: StudyStatsBarProps) {
  const streakTooltip =
    stats.longestStreakDays > 0
      ? `ต่อเนื่องสูงสุด ${stats.longestStreakDays} วัน`
      : undefined;

  return (
    <section
      aria-label="สถิติการทบทวน"
      className={`liquid-glass-card rounded-[var(--radius-md)] px-4 py-2.5 ${className}`.trim()}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] leading-snug text-[var(--ink-secondary)]">
          <span>
            วันนี้{' '}
            <strong className="font-semibold tabular-nums text-[var(--ink-primary)]">
              <NumberTicker value={stats.todayCount} />
            </strong>{' '}
            คำ
          </span>
          <span aria-hidden="true" className="text-[var(--ink-hint)]">
            ·
          </span>
          <span title={streakTooltip}>
            ต่อเนื่อง{' '}
            <strong className="font-semibold tabular-nums text-[var(--ink-primary)]">
              <NumberTicker value={stats.currentStreakDays} />
            </strong>{' '}
            วัน
          </span>
          <span aria-hidden="true" className="text-[var(--ink-hint)]">
            ·
          </span>
          <span title="อัตราตอบถูก (ดี / ง่าย) ในช่วง 30 วันที่ผ่านมา">
            แม่นยำ{' '}
            <strong className="font-semibold tabular-nums text-[var(--ink-primary)]">
              {stats.accuracy30d === null ? (
                '—'
              ) : (
                <>
                  <NumberTicker value={stats.accuracy30d} />%
                </>
              )}
            </strong>
          </span>
        </div>

        <div
          className="flex items-center gap-2"
          aria-label="กิจกรรมทบทวน 14 วันล่าสุด"
        >
          <span className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--ink-hint)]">
            14 วัน
          </span>
          <div className="flex h-5 items-end gap-[3px]" role="list">
            {stats.last14Days.map((day, idx) => {
              const barStyle = BAR_STYLE_BY_LEVEL[day.level];
              const isToday = idx === stats.last14Days.length - 1;
              const tooltip = `${day.label}: ${day.count} คำ`;
              return (
                <span
                  key={day.dateKey}
                  role="listitem"
                  title={tooltip}
                  aria-label={tooltip}
                  className={`inline-block w-[5px] rounded-full transition-opacity duration-150 hover:opacity-100 ${
                    isToday ? 'ring-1 ring-[var(--accent-border)] ring-offset-1 ring-offset-transparent' : ''
                  }`.trim()}
                  style={barStyle}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
