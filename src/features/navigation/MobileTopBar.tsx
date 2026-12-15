import type { Language, ThemeName } from '../../domain/types';
import {
  IconMenu,
  IconMoon,
  IconSettings,
  IconSun,
} from '../../components/Icons';
import type { LevelSummary } from './types';

export interface MobileTopBarProps {
  languages: Language[];
  selectedLanguageId: string;
  levelSummaries: LevelSummary[];
  selectedLevelId: string;
  onSelectLanguage: (languageId: string) => void;
  onSelectLevel: (levelId: string) => void;
  onOpenMenu: () => void;
  onOpenSettings: () => void;
  needsBackupReminder?: boolean;
  theme: ThemeName;
  onToggleTheme: (originEl?: HTMLElement | null) => void;
}

export function MobileTopBar({
  languages,
  selectedLanguageId,
  levelSummaries,
  selectedLevelId,
  onSelectLanguage,
  onSelectLevel,
  onOpenMenu,
  onOpenSettings,
  needsBackupReminder = false,
  theme,
  onToggleTheme,
}: MobileTopBarProps) {
  const isDark = theme === 'mono-dark';

  return (
    <header className="liquid-glass !border-x-0 !border-t-0 sticky top-0 z-30 pt-[env(safe-area-inset-top)] md:hidden">
      <div className="flex h-13 items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="เปิดเมนูภาษาและระดับ"
            className="tactile-press inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <IconMenu size={18} />
          </button>

          <div
            role="group"
            aria-label="เลือกภาษา"
            className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto overflow-y-hidden whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {languages.map((language) => {
              const isSelected = language.id === selectedLanguageId;
              return (
                <button
                  key={language.id}
                  type="button"
                  onClick={() => onSelectLanguage(language.id)}
                  aria-pressed={isSelected}
                  aria-label={`${language.name} (${language.code})`}
                  className={`tactile-press inline-flex h-8 shrink-0 cursor-pointer items-center justify-center rounded-full border px-3 font-mono text-xs font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'border-transparent bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                      : 'border-transparent bg-[var(--bg-seg)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {language.code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={(e) => onToggleTheme(e.currentTarget)}
            aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
            className="tactile-press inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            {isDark ? <IconSun size={17} /> : <IconMoon size={17} />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label={
              needsBackupReminder
                ? 'เปิดการตั้งค่า (แนะนำให้สำรองข้อมูล)'
                : 'เปิดการตั้งค่า'
            }
            title={
              needsBackupReminder
                ? 'เปิดการตั้งค่า · แนะนำให้สำรองข้อมูลล่าสุด'
                : 'เปิดการตั้งค่า'
            }
            className="tactile-press relative inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
          >
            <IconSettings size={17} />
            {needsBackupReminder ? (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--action-orange)] ring-2 ring-[var(--bg-surface)]"
              />
            ) : null}
          </button>
        </div>
      </div>

      <nav
        aria-label="เลือกระดับภาษา"
        className="border-t border-[var(--border-hairline)] px-3 py-2"
      >
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto overflow-y-hidden whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {levelSummaries.map((summary) => {
            const isSelected = summary.level.id === selectedLevelId;
            return (
              <button
                key={summary.level.id}
                type="button"
                onClick={() => onSelectLevel(summary.level.id)}
                aria-current={isSelected ? 'page' : undefined}
                title={summary.level.label}
                className={`tactile-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  isSelected
                    ? 'border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] text-[var(--btn-primary-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{summary.level.code}</span>
                {summary.dueCards > 0 ? (
                  <span
                    className={`tabular-nums rounded px-1 text-xs leading-tight ${
                      isSelected
                        ? 'bg-white/15 text-[var(--btn-primary-fg)]'
                        : 'bg-[var(--bg-surface-alt)] text-[var(--ink-primary)]'
                    }`}
                  >
                    {summary.dueCards}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
