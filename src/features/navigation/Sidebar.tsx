import type { Language, ThemeName } from '../../domain/types';
import {
  IconChevronRight,
  IconDatabase,
  IconLayers,
  IconMoon,
  IconSettings,
  IconSun,
} from '../../components/Icons';
import { ProgressBar } from '../../components/ProgressBar';
import type { LevelSummary } from './types';

export interface SidebarProps {
  languages: Language[];
  selectedLanguageId: string;
  levelSummariesByLang: Record<string, LevelSummary[]>;
  selectedLevelId: string;
  onSelectLanguage: (languageId: string) => void;
  onSelectLevel: (languageId: string, levelId: string) => void;
  onOpenBackup: () => void;
  onOpenSettings: () => void;
  needsBackupReminder: boolean;
  theme: ThemeName;
  onToggleTheme: () => void;
}

export function Sidebar({
  languages,
  selectedLanguageId,
  levelSummariesByLang,
  selectedLevelId,
  onSelectLanguage,
  onSelectLevel,
  onOpenBackup,
  onOpenSettings,
  needsBackupReminder,
  theme,
  onToggleTheme,
}: SidebarProps) {
  const isDark = theme === 'mono-dark';

  return (
    <aside
      aria-label="เมนูภาษาและระดับ"
      className="hidden md:flex md:sticky md:top-0 md:h-screen w-[248px] shrink-0 flex-col border-r border-[var(--border-hairline)] bg-[var(--bg-sidebar)] text-[var(--ink-primary)]"
    >
      <div className="flex items-center gap-2.5 border-b border-[var(--border-hairline)] px-4 py-3.5">
        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]">
          <IconLayers size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold leading-tight tracking-tight text-[var(--ink-primary)]">
            Flash-Card
          </div>
          <div className="truncate text-xs leading-tight text-[var(--ink-hint)]">
            Mono Studio · Local-First
          </div>
        </div>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 py-3">
        <div className="mb-2 px-2 text-xs font-medium text-[var(--ink-hint)]">
          ภาษาและระดับ
        </div>

        <ul className="space-y-1">
          {languages.map((language) => {
            const isSelectedLang = language.id === selectedLanguageId;
            const summaries = levelSummariesByLang[language.id] ?? [];
            const totalDueForLang = summaries.reduce(
              (acc, item) => acc + item.dueCards,
              0,
            );

            return (
              <li key={language.id}>
                <button
                  type="button"
                  onClick={() => onSelectLanguage(language.id)}
                  aria-expanded={isSelectedLang}
                  className={`tactile-press flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border px-2 py-2 text-left transition-colors ${
                    isSelectedLang
                      ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                      : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    className={`inline-flex min-w-[2.125rem] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border px-1.5 py-0.5 font-mono text-xs font-semibold leading-none ${
                      isSelectedLang
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-active)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {language.code}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium leading-tight">
                      {language.name}
                    </span>
                    <span className="block truncate text-xs leading-tight text-[var(--ink-hint)]">
                      {language.nativeName}
                    </span>
                  </span>

                  {!isSelectedLang && totalDueForLang > 0 ? (
                    <span className="tabular-nums shrink-0 text-xs text-[var(--ink-hint)]">
                      {totalDueForLang}
                    </span>
                  ) : null}

                  <span
                    className={`shrink-0 text-[var(--ink-hint)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isSelectedLang ? 'rotate-90 text-[var(--ink-primary)]' : ''
                    }`}
                  >
                    <IconChevronRight size={15} />
                  </span>
                </button>

                <div className="accordion-grid" data-open={isSelectedLang}>
                  <div className="accordion-inner">
                    <ul
                      aria-hidden={!isSelectedLang}
                      className="mt-1 ml-3.5 space-y-1 border-l border-[var(--border-hairline)] pl-2.5 pb-1"
                    >
                      {summaries.length === 0 ? (
                        <li className="px-2 py-1.5 text-xs text-[var(--ink-hint)]">
                          ยังไม่มีระดับภาษา
                        </li>
                      ) : (
                        summaries.map((summary) => {
                          const isSelectedLevel =
                            summary.level.id === selectedLevelId;
                          const masteryPct =
                            summary.totalCards > 0
                              ? Math.round(
                                  (summary.masteredCards / summary.totalCards) *
                                    100,
                                )
                              : 0;
                          const isComplete =
                            summary.totalCards > 0 &&
                            summary.masteredCards >= summary.totalCards;

                          return (
                            <li key={summary.level.id}>
                              <button
                                type="button"
                                tabIndex={isSelectedLang ? 0 : -1}
                                onClick={() =>
                                  onSelectLevel(language.id, summary.level.id)
                                }
                                aria-current={
                                  isSelectedLevel ? 'page' : undefined
                                }
                                className={`tactile-press relative flex w-full cursor-pointer flex-col gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-2 text-left transition-colors ${
                                  isSelectedLevel
                                    ? 'border-[var(--border-strong)] bg-[var(--bg-active)] text-[var(--ink-primary)]'
                                    : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                                }`}
                              >
                                {isSelectedLevel ? (
                                  <span
                                    aria-hidden="true"
                                    className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-r bg-[var(--accent-primary)]"
                                  />
                                ) : null}

                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate text-xs font-semibold leading-tight">
                                    {summary.level.label}
                                  </span>
                                  <span
                                    className={`tabular-nums shrink-0 text-xs leading-tight ${
                                      summary.dueCards > 0
                                        ? 'font-medium text-[var(--ink-primary)]'
                                        : 'text-[var(--ink-hint)]'
                                    }`}
                                  >
                                    {summary.dueCards > 0
                                      ? `${summary.dueCards} due`
                                      : '0 due'}
                                  </span>
                                </div>

                                <div className="flex items-center gap-2">
                                  <ProgressBar
                                    value={masteryPct}
                                    size="hairline"
                                    tone={isComplete ? 'good' : 'accent'}
                                    label={`ความชำนาญ ${summary.level.label} ${masteryPct}%`}
                                    className="flex-1"
                                  />
                                  <span className="tabular-nums shrink-0 text-xs leading-none text-[var(--ink-hint)]">
                                    {summary.masteredCards}/{summary.totalCards}
                                  </span>
                                </div>
                              </button>
                            </li>
                          );
                        })
                      )}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-1.5 border-t border-[var(--border-hairline)] p-2.5">
        <button
          type="button"
          onClick={onOpenBackup}
          aria-label={
            needsBackupReminder
              ? 'สำรองข้อมูล .json / .tsv (แนะนำให้สำรองข้อมูล)'
              : 'สำรองข้อมูล .json / .tsv'
          }
          title={
            needsBackupReminder
              ? 'แนะนำให้สำรองข้อมูลล่าสุด (.json / .tsv)'
              : 'นำเข้าและส่งออกข้อมูล (.json / .tsv)'
          }
          className="tactile-press flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 text-left text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
        >
          <IconDatabase size={15} />
          <span className="min-w-0 flex-1 truncate">
            สำรองข้อมูล .json / .tsv
          </span>
          {needsBackupReminder ? (
            <span
              aria-hidden="true"
              className="h-2 w-2 shrink-0 rounded-full bg-[var(--status-hard-fg)]"
            />
          ) : null}
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              isDark
                ? 'สลับเป็นธีมสว่าง Kanso Paper'
                : 'สลับเป็นธีมมืด Mono Studio'
            }
            className="tactile-press inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            {isDark ? <IconSun size={15} /> : <IconMoon size={15} />}
            <span className="truncate">{isDark ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="เปิดการตั้งค่า"
            className="tactile-press inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            <IconSettings size={15} />
            <span className="truncate">ตั้งค่า</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
