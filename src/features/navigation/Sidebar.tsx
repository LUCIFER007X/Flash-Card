import { useState } from 'react';
import type { Language, ThemeName } from '../../domain/types';
import {
  IconChevronRight,
  IconCloud,
  IconLayers,
  IconLogOut,
  IconMoon,
  IconPanelLeft,
  IconSettings,
  IconSun,
} from '../../components/Icons';
import { ProgressBar } from '../../components/ProgressBar';
import type { CloudSyncState } from '../../hooks/useAuth';
import type { LevelSummary } from './types';

export interface SidebarProps {
  languages: Language[];
  selectedLanguageId: string;
  levelSummariesByLang: Record<string, LevelSummary[]>;
  selectedLevelId: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectLanguage: (languageId: string) => void;
  onSelectLevel: (languageId: string, levelId: string) => void;
  onOpenSettings: () => void;
  needsBackupReminder: boolean;
  theme: ThemeName;
  onToggleTheme: (originEl?: HTMLElement | null) => void;
  userEmail?: string;
  syncState?: CloudSyncState;
  onSyncNow?: () => void;
  onSignOut?: () => void;
}

export function Sidebar({
  languages,
  selectedLanguageId,
  levelSummariesByLang,
  selectedLevelId,
  collapsed,
  onToggleCollapse,
  onSelectLanguage,
  onSelectLevel,
  onOpenSettings,
  needsBackupReminder,
  theme,
  onToggleTheme,
  userEmail,
  syncState,
  onSyncNow,
  onSignOut,
}: SidebarProps) {
  const isDark = theme === 'mono-dark';
  const [foldedLangId, setFoldedLangId] = useState<string | null>(null);

  return (
    <aside
      aria-label="เมนูภาษาและระดับ"
      aria-hidden={collapsed}
      inert={collapsed}
      className={`liquid-glass !border-y-0 !border-l-0 hidden md:flex md:sticky md:top-0 md:h-dvh shrink-0 flex-col overflow-hidden text-[var(--ink-primary)] transition-[width,opacity] duration-250 ease-[var(--ease-out)] ${
        collapsed
          ? 'w-0 !border-r-0 opacity-0 pointer-events-none'
          : 'w-[252px] opacity-100'
      }`}
    >
      <div className="flex w-[252px] items-center gap-2.5 px-4 pt-4 pb-3.5">
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)] shadow-sm">
          <IconLayers size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold leading-tight tracking-tight text-[var(--ink-primary)]">
            Flash-Card
          </div>
          <div className="truncate text-xs leading-tight text-[var(--ink-hint)]">
            Local-First · Offline
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label="เก็บแถบด้านข้าง"
          title="เก็บแถบด้านข้าง"
          className="tactile-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-hint)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
        >
          <IconPanelLeft size={16} />
        </button>
      </div>

      <nav className="min-h-0 w-[252px] flex-1 overflow-y-auto px-2.5 py-3">
        <div className="mb-2 px-2 text-xs font-medium text-[var(--ink-hint)]">
          ภาษาและระดับ
        </div>

        <ul className="space-y-1">
          {languages.map((language) => {
            const isSelectedLang = language.id === selectedLanguageId;
            const isExpanded = isSelectedLang && foldedLangId !== language.id;
            const summaries = levelSummariesByLang[language.id] ?? [];
            const totalDueForLang = summaries.reduce(
              (acc, item) => acc + item.dueCards,
              0,
            );

            return (
              <li key={language.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (isSelectedLang) {
                      setFoldedLangId((prev) => (prev === language.id ? null : language.id));
                    } else {
                      setFoldedLangId(null);
                      onSelectLanguage(language.id);
                    }
                  }}
                  aria-expanded={isExpanded}
                  className={`tactile-press flex w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] border px-2.5 py-2 text-left transition-colors ${
                    isSelectedLang
                      ? 'border-transparent bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  <span
                    className={`inline-flex min-w-[2.125rem] shrink-0 items-center justify-center rounded-[7px] px-1.5 py-1 font-mono text-xs font-semibold leading-none ${
                      isSelectedLang
                        ? 'bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                        : 'bg-[var(--bg-seg)] text-[var(--ink-secondary)]'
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

                  {!isExpanded && totalDueForLang > 0 ? (
                    <span className="tabular-nums shrink-0 text-xs text-[var(--ink-hint)]">
                      {totalDueForLang}
                    </span>
                  ) : null}

                  <span
                    className={`shrink-0 text-[var(--ink-hint)] transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isExpanded ? 'rotate-90 text-[var(--ink-primary)]' : ''
                    }`}
                  >
                    <IconChevronRight size={15} />
                  </span>
                </button>

                <div className="accordion-grid" data-open={isExpanded}>
                  <div className="accordion-inner">
                    <ul
                      aria-hidden={!isExpanded}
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
                                tabIndex={isExpanded ? 0 : -1}
                                onClick={() =>
                                  onSelectLevel(language.id, summary.level.id)
                                }
                                aria-current={
                                  isSelectedLevel ? 'page' : undefined
                                }
                                className={`tactile-press relative flex w-full cursor-pointer flex-col gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-2 text-left transition-colors ${
                                  isSelectedLevel
                                    ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[var(--pill-shadow)]'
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
                                        ? 'font-semibold text-[var(--action-orange)]'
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

      <div className="w-[252px] space-y-2 border-t border-[var(--border-hairline)] p-2.5">
        {userEmail && (
          <div className="flex items-center justify-between gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1.5">
            <button
              type="button"
              onClick={onSyncNow}
              disabled={syncState === 'syncing'}
              title={
                syncState === 'syncing'
                  ? 'กำลังซิงก์ข้อมูล...'
                  : syncState === 'offline'
                    ? 'ออฟไลน์ — คลิกเพื่อลองซิงก์'
                    : syncState === 'error'
                      ? 'ซิงก์ไม่สำเร็จ — คลิกเพื่อลองใหม่'
                      : 'ซิงก์ข้อมูลข้ามเครื่องแล้ว — คลิกเพื่อซิงก์ทันที'
              }
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] disabled:opacity-60"
            >
              <IconCloud
                size={13}
                className={
                  syncState === 'syncing'
                    ? 'shrink-0 animate-pulse text-[var(--accent-primary)]'
                    : syncState === 'error'
                      ? 'shrink-0 text-[var(--status-again-fg)]'
                      : syncState === 'synced'
                        ? 'shrink-0 text-[var(--status-good-fg)]'
                        : 'shrink-0 text-[var(--ink-hint)]'
                }
              />
              <span className="truncate">{userEmail}</span>
            </button>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                aria-label="ออกจากระบบ"
                title="ออกจากระบบ"
                className="tactile-press inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--ink-hint)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <IconLogOut size={13} />
              </button>
            )}
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={(e) => onToggleTheme(e.currentTarget)}
            aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
            title={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
            className="tactile-press inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            {isDark ? <IconSun size={15} /> : <IconMoon size={15} />}
            <span className="truncate">{isDark ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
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
            className="tactile-press relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            <IconSettings size={15} />
            <span className="truncate">ตั้งค่า</span>
            {needsBackupReminder ? (
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--action-orange)]"
              />
            ) : null}
          </button>
        </div>
      </div>
    </aside>
  );
}
