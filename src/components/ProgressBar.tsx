export interface ProgressBarProps {
  value: number;
  label?: string;
  size?: 'hairline' | 'sm' | 'md';
  tone?: 'accent' | 'good' | 'hard' | 'again';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<ProgressBarProps['size']>, string> = {
  hairline: 'h-[3px]',
  sm: 'h-1.5',
  md: 'h-2',
};

const TONE_COLORS: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  accent: 'var(--accent-primary)',
  good: 'var(--status-good-fg)',
  hard: 'var(--status-hard-fg)',
  again: 'var(--status-again-fg)',
};

export function ProgressBar({
  value,
  label,
  size = 'sm',
  tone = 'accent',
  className = '',
}: ProgressBarProps) {
  const clamped = Number.isFinite(value)
    ? Math.min(100, Math.max(0, value))
    : 0;
  const rounded = Math.round(clamped);
  const scale = clamped / 100;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={rounded}
      className={`w-full overflow-hidden rounded-full bg-[var(--border-hairline)] ${SIZE_CLASSES[size]} ${className}`.trim()}
    >
      <div
        className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
        style={{
          transform: `scaleX(${scale})`,
          backgroundColor: TONE_COLORS[tone],
        }}
      />
    </div>
  );
}
