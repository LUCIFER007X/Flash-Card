import { useMemo, useState } from 'react';
import { AudioEqualizer } from '@/components/AudioEqualizer';
import {
  IconAlphabet,
  IconBookOpen,
  IconCheck,
  IconPen,
  IconRefresh,
  IconTarget,
  IconVolume,
  IconVolumeSlow,
} from '@/components/Icons';
import type { Language } from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';
import { getAlphabetSystemForLanguage } from './data';
import type { AlphabetEntry, AlphabetEntryKind } from './types';
import { WritingPad } from './WritingPad';

export interface AlphabetWorkspaceProps {
  language: Language;
}

type AlphabetMode = 'chart' | 'quiz';

const SECTION_ALL_ID = '__all__';
const SECTION_CONSONANTS_ID = '__consonants_all__';

const KIND_BADGE: Record<
  AlphabetEntryKind,
  { label: string; style: React.CSSProperties }
> = {
  vowel: {
    label: 'สระ',
    style: {
      color: 'var(--accent-primary)',
      backgroundColor: 'var(--accent-soft)',
      borderColor: 'var(--accent-border)',
    },
  },
  final: {
    label: 'ตัวสะกด',
    style: {
      color: 'var(--status-hard-fg)',
      backgroundColor: 'var(--status-hard-bg)',
      borderColor: 'var(--status-hard-border)',
    },
  },
  tone: {
    label: 'วรรณยุกต์',
    style: {
      color: 'var(--status-easy-fg)',
      backgroundColor: 'var(--status-easy-bg)',
      borderColor: 'var(--status-easy-border)',
    },
  },
  combo: {
    label: 'เสียงควบ',
    style: {
      color: 'var(--status-good-fg)',
      backgroundColor: 'var(--status-good-bg)',
      borderColor: 'var(--status-good-border)',
    },
  },
  consonant: {
    label: 'พยัญชนะ',
    style: {
      color: 'var(--ink-secondary)',
      backgroundColor: 'var(--bg-surface-alt)',
      borderColor: 'var(--border-hairline)',
    },
  },
  syllable: {
    label: 'พยางค์',
    style: {
      color: 'var(--ink-secondary)',
      backgroundColor: 'var(--bg-surface-alt)',
      borderColor: 'var(--border-hairline)',
    },
  },
};

interface QuizQuestion {
  target: AlphabetEntry;
  choices: AlphabetEntry[];
}

function buildQuizQuestion(
  entries: readonly AlphabetEntry[],
  seed: number,
): QuizQuestion | null {
  if (entries.length < 2) return null;
  const targetIdx = Math.abs(seed * 7 + 3) % entries.length;
  const target = entries[targetIdx]!;

  const pool = entries.filter((e) => e.id !== target.id);
  const picked: AlphabetEntry[] = [target];
  const choiceCount = Math.min(4, entries.length);

  for (let i = 0; i < pool.length && picked.length < choiceCount; i += 1) {
    const idx = (seed * 13 + i * 5 + 1) % pool.length;
    const candidate = pool[idx];
    if (candidate && !picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
  }

  // Deterministic rotation so correct answer isn't always first
  const rotateBy = seed % picked.length;
  const choices = [...picked.slice(rotateBy), ...picked.slice(0, rotateBy)];

  return { target, choices };
}

export function AlphabetWorkspace({ language }: AlphabetWorkspaceProps) {
  const system = useMemo(
    () => getAlphabetSystemForLanguage(language.id, language.code),
    [language.id, language.code],
  );

  const [mode, setMode] = useState<AlphabetMode>('chart');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(SECTION_ALL_ID);
  const [selectedEntryId, setSelectedEntryId] = useState<string>('');
  const [speakingTarget, setSpeakingTarget] = useState<string | null>(null);
  const [writingOpen, setWritingOpen] = useState(false);

  // Quiz state
  const [quizSeed, setQuizSeed] = useState(1);
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);
  const [quizCorrectCount, setQuizCorrectCount] = useState(0);
  const [quizTotalCount, setQuizTotalCount] = useState(0);

  const {
    isSupported: audioSupported,
    isSpeaking,
    activeRate,
    speak,
    stop: stopAudio,
  } = useAudioTts();

  const { setContainer: setModeContainer, indicatorStyle: modeIndicatorStyle } =
    useSlidingIndicator<AlphabetMode>(mode);

  const allEntries = useMemo(() => {
    if (!system) return [];
    return system.sections.flatMap((s) => s.entries);
  }, [system]);

  const combinedConsonants = useMemo(() => {
    if (!system) return [];
    const seen = new Set<string>();
    const result: AlphabetEntry[] = [];
    for (const section of system.sections) {
      for (const entry of section.entries) {
        if (
          entry.kind === 'consonant' ||
          entry.kind === 'syllable' ||
          entry.kind === 'combo'
        ) {
          if (!seen.has(entry.id)) {
            seen.add(entry.id);
            result.push(entry);
          }
        }
      }
    }
    return result;
  }, [system]);

  const isAllView = selectedSectionId === SECTION_ALL_ID;
  const isCombinedConsonantsView = selectedSectionId === SECTION_CONSONANTS_ID;

  const activeSection = useMemo(() => {
    if (!system || system.sections.length === 0) return null;
    if (selectedSectionId === SECTION_ALL_ID || selectedSectionId === SECTION_CONSONANTS_ID) {
      return null;
    }
    return (
      system.sections.find((s) => s.id === selectedSectionId) ??
      system.sections[0]!
    );
  }, [system, selectedSectionId]);

  const visibleEntriesPool = useMemo(() => {
    if (isAllView) return allEntries;
    if (isCombinedConsonantsView) return combinedConsonants;
    return activeSection?.entries ?? [];
  }, [isAllView, isCombinedConsonantsView, allEntries, combinedConsonants, activeSection]);

  const activeEntry = useMemo(() => {
    if (visibleEntriesPool.length === 0) return null;
    return (
      visibleEntriesPool.find((e) => e.id === selectedEntryId) ??
      visibleEntriesPool[0]!
    );
  }, [visibleEntriesPool, selectedEntryId]);

  const quizQuestion = useMemo(() => {
    if (visibleEntriesPool.length < 2) return null;
    return buildQuizQuestion(visibleEntriesPool, quizSeed);
  }, [visibleEntriesPool, quizSeed]);

  const activeScopeTitle = isAllView
    ? `รวมทั้งหมด (${allEntries.length} รายการ)`
    : isCombinedConsonantsView
      ? `พยัญชนะรวมทั้งหมด (${combinedConsonants.length} ตัว)`
      : (activeSection?.title ?? '');

  if (!system || system.sections.length === 0) {
    return (
      <section
        aria-label="ระบบตัวอักษร"
        className="flex flex-col items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-12 text-center"
      >
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]">
          <IconAlphabet size={22} />
        </span>
        <div className="space-y-1">
          <h2 className="m-0 text-base font-semibold text-[var(--ink-primary)]">
            ยังไม่มีตารางตัวอักษรในตัวสำหรับภาษา {language.name}
          </h2>
          <p className="measure-prose m-0 text-xs text-[var(--ink-secondary)]">
            ตารางตัวอักษร สระ และตัวสะกดพร้อมเสียงอ่านรองรับภาษาหลักทั้ง 4 ภาษา (JP, EN, KR, ZH)
          </p>
        </div>
      </section>
    );
  }

  const totalSymbols = system.sections.reduce((acc, s) => acc + s.entries.length, 0);

  const handleSpeakText = (key: string, text: string, rate: 1 | 0.7 = 1) => {
    if (!audioSupported || !text.trim()) return;
    setSpeakingTarget(key);
    speak(text, language.ttsLang, {
      rate,
      voiceURI: language.preferredVoiceURI,
    });
  };

  const handleSelectEntry = (entry: AlphabetEntry) => {
    setSelectedEntryId(entry.id);
    handleSpeakText(entry.id, entry.ttsText, 1);
  };

  const handleSelectSection = (sectionId: string) => {
    stopAudio();
    setSelectedSectionId(sectionId);
    setSelectedEntryId('');
    setSelectedChoiceId(null);
    setQuizSeed((s) => s + 1);
  };

  const handleAnswerQuiz = (choice: AlphabetEntry) => {
    if (!quizQuestion || selectedChoiceId !== null) return;
    setSelectedChoiceId(choice.id);
    setQuizTotalCount((n) => n + 1);
    if (choice.id === quizQuestion.target.id) {
      setQuizCorrectCount((n) => n + 1);
    }
    handleSpeakText(quizQuestion.target.id, quizQuestion.target.ttsText, 1);
  };

  const handleNextQuiz = () => {
    stopAudio();
    setSelectedChoiceId(null);
    setQuizSeed((s) => s + 1);
  };

  const getGridColsClass = (cols?: 4 | 5 | 6) =>
    cols === 6
      ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
      : cols === 4
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
        : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-5';

  const renderEntryCard = (entry: AlphabetEntry, idx: number) => {
    const isSelected = activeEntry?.id === entry.id;
    const isPlayingThis = isSpeaking && speakingTarget === entry.id;
    const isHighlightedKind =
      entry.kind === 'vowel' || entry.kind === 'final' || entry.kind === 'tone';

    return (
      <button
        key={entry.id}
        type="button"
        onClick={() => handleSelectEntry(entry)}
        style={{ '--stagger-index': Math.min(idx, 8) } as React.CSSProperties}
        className={`stagger-item card-hover-lift flex min-w-0 cursor-pointer flex-col items-start justify-between gap-2 rounded-[var(--radius-md)] border p-3.5 text-left ${
          isSelected
            ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] ring-1 ring-[var(--accent-primary)]'
            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
        }`}
      >
        <div className="flex w-full items-start justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold leading-tight text-[var(--ink-primary)]">
              {entry.symbol}
            </span>
            {entry.secondarySymbol && (
              <span className="text-sm font-medium text-[var(--ink-hint)]">
                {entry.secondarySymbol}
              </span>
            )}
          </div>

          {isPlayingThis ? (
            <span className="text-[var(--accent-primary)]">
              <AudioEqualizer />
            </span>
          ) : isHighlightedKind ? (
            <span
              className="shrink-0 rounded-full border px-1.5 py-0.5 text-xs font-medium leading-none"
              style={KIND_BADGE[entry.kind].style}
            >
              {KIND_BADGE[entry.kind].label}
            </span>
          ) : null}
        </div>

        <div className="w-full space-y-0.5">
          <div className="truncate font-mono text-xs font-semibold text-[var(--accent-primary)]">
            {entry.romanization}
          </div>
          <div className="truncate text-xs text-[var(--ink-secondary)]">
            {entry.thaiHint}
          </div>
        </div>
      </button>
    );
  };

  return (
    <section aria-label="ระบบตัวอักษร สระ และตัวสะกด" className="flex min-w-0 flex-col gap-4">
      {/* Top Header & Chart/Quiz Mode Switcher */}
      <div className="surface-card flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="m-0 text-sm font-semibold text-[var(--ink-primary)] sm:text-base">
                {system.title}
              </h2>
              <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                {totalSymbols} รายการ
              </span>
            </div>
            <p className="m-0 text-xs text-[var(--ink-secondary)]">{system.subtitle}</p>
          </div>

          {/* Sliding Pill Switcher */}
          <div
            ref={setModeContainer}
            role="group"
            aria-label="โหมดเรียนตัวอักษร"
            className="relative inline-flex shrink-0 self-start rounded-[11px] bg-[var(--bg-seg)] p-[3px] sm:self-auto"
          >
            <span
              aria-hidden="true"
              className="tab-indicator"
              style={modeIndicatorStyle}
            />
            <button
              data-tab-key="chart"
              type="button"
              onClick={() => {
                stopAudio();
                setMode('chart');
              }}
              aria-pressed={mode === 'chart'}
              className={`relative z-10 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1 text-xs font-medium transition-colors ${
                mode === 'chart'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconBookOpen size={14} />
              <span>ตารางอักษร</span>
            </button>
            <button
              data-tab-key="quiz"
              type="button"
              onClick={() => {
                stopAudio();
                setSelectedChoiceId(null);
                setMode('quiz');
              }}
              aria-pressed={mode === 'quiz'}
              className={`relative z-10 inline-flex min-h-[30px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] px-3 py-1 text-xs font-medium transition-colors ${
                mode === 'quiz'
                  ? 'text-[var(--ink-primary)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <IconTarget size={14} />
              <span>ควิซทายเสียง</span>
            </button>
          </div>
        </div>

        {/* Category Section Pills (All + Combined Consonants + Individual Sections) */}
        <div
          role="tablist"
          aria-label="หมวดตัวอักษร สระ และตัวสะกด"
          className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-[var(--border-hairline)] pt-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={isAllView}
            onClick={() => handleSelectSection(SECTION_ALL_ID)}
            className={`tactile-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
              isAllView
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <span>รวมทั้งหมด</span>
            <span className="tabular-nums opacity-80">{totalSymbols}</span>
          </button>

          {combinedConsonants.length > 0 && (
            <button
              type="button"
              role="tab"
              aria-selected={isCombinedConsonantsView}
              onClick={() => handleSelectSection(SECTION_CONSONANTS_ID)}
              className={`tactile-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                isCombinedConsonantsView
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <span>พยัญชนะรวม</span>
              <span className="tabular-nums opacity-80">{combinedConsonants.length}</span>
            </button>
          )}

          {system.sections.map((section) => {
            const isActive = !isAllView && !isCombinedConsonantsView && section.id === activeSection?.id;
            return (
              <button
                key={section.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectSection(section.id)}
                className={`tactile-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{section.shortTitle}</span>
                <span className="tabular-nums opacity-80">{section.entries.length}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CHART MODE */}
      {mode === 'chart' ? (
        <div key={`chart-${selectedSectionId}`} className="view-enter flex flex-col gap-4">
          {/* Active Character Spotlight Detail Card + WritingPad Accordion */}
          {activeEntry && (
            <div className="flex flex-col">
              <div className="surface-card flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-16 min-w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-[var(--radius-md)] border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 text-center">
                    <span className="text-2xl font-bold leading-none text-[var(--accent-primary)] sm:text-3xl">
                      {activeEntry.symbol}
                    </span>
                    {activeEntry.secondarySymbol && (
                      <span className="mt-1 text-xs font-medium text-[var(--ink-secondary)]">
                        {activeEntry.secondarySymbol}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-[var(--ink-primary)]">
                        {activeEntry.romanization}
                      </span>
                      <span
                        className="rounded-full border px-2 py-0.5 text-xs font-medium"
                        style={KIND_BADGE[activeEntry.kind].style}
                      >
                        {KIND_BADGE[activeEntry.kind].label}
                      </span>
                    </div>
                    <p className="m-0 text-sm font-medium text-[var(--ink-secondary)]">
                      เสียงเทียบไทย: <span className="text-[var(--ink-primary)]">{activeEntry.thaiHint}</span>
                    </p>
                    {activeEntry.note && (
                      <p className="measure-prose m-0 text-xs text-[var(--ink-hint)]">
                        {activeEntry.note}
                      </p>
                    )}
                    {activeEntry.example && (
                      <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                        <span className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 font-semibold text-[var(--ink-primary)]">
                          {activeEntry.example.word}
                        </span>
                        <span className="text-[var(--ink-secondary)]">
                          {activeEntry.example.reading} — {activeEntry.example.meaning}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Audio & Writing Pad Controls */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {audioSupported && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleSpeakText(
                            `detail-${activeEntry.id}`,
                            activeEntry.ttsText,
                            1,
                          )
                        }
                        className={`tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors ${
                          isSpeaking &&
                          speakingTarget === `detail-${activeEntry.id}` &&
                          activeRate === 1
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                            : 'border-transparent bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:opacity-90'
                        }`}
                      >
                        {isSpeaking &&
                        speakingTarget === `detail-${activeEntry.id}` &&
                        activeRate === 1 ? (
                          <AudioEqualizer />
                        ) : (
                          <IconVolume size={15} />
                        )}
                        <span>ฟังเสียง 1.0x</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleSpeakText(
                            `detail-slow-${activeEntry.id}`,
                            activeEntry.example?.word.split('/')[0]?.trim() || activeEntry.ttsText,
                            0.7,
                          )
                        }
                        className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-transparent bg-[var(--bg-seg)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                      >
                        <IconVolumeSlow size={15} />
                        <span>ช้า 0.7x</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setWritingOpen((prev) => !prev)}
                    aria-pressed={writingOpen}
                    aria-expanded={writingOpen}
                    className={`tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      writingOpen
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <IconPen size={15} />
                    <span>ฝึกเขียน</span>
                  </button>
                </div>
              </div>

              <div
                data-open={writingOpen ? 'true' : 'false'}
                aria-hidden={!writingOpen}
                inert={!writingOpen}
                className={`accordion-grid ${writingOpen ? '' : 'pointer-events-none'}`}
              >
                <div className="accordion-inner">
                  <div className="pt-3">
                    <WritingPad
                      symbol={activeEntry.symbol}
                      romanization={activeEntry.romanization}
                      thaiHint={activeEntry.thaiHint}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Interactive Character Grids (All-in-One Stacked, Combined Consonants, or Single Section) */}
          {isAllView ? (
            <div className="flex flex-col gap-6">
              {system.sections.map((section) => (
                <div key={section.id} className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
                    <div>
                      <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                        {section.title}
                      </h3>
                      <p className="m-0 mt-0.5 text-xs text-[var(--ink-secondary)]">
                        {section.description}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-[var(--ink-hint)] tabular-nums">
                      {section.entries.length} รายการ
                    </span>
                  </div>
                  <div className={`grid gap-2.5 ${getGridColsClass(section.columns)}`}>
                    {section.entries.map((entry, idx) => renderEntryCard(entry, idx))}
                  </div>
                </div>
              ))}
            </div>
          ) : isCombinedConsonantsView ? (
            <div className="flex flex-col gap-3">
              <div className="px-0.5">
                <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                  พยัญชนะรวมทั้งหมด ({combinedConsonants.length} รายการ)
                </h3>
                <p className="m-0 mt-0.5 text-xs text-[var(--ink-secondary)]">
                  รวบรวมพยัญชนะและเสียงพยัญชนะทั้งหมดของภาษา {language.name} ไว้ในตารางเดียว กดที่ตัวอักษรเพื่อฟังเสียงจริง
                </p>
              </div>
              <div className={`grid gap-2.5 ${getGridColsClass(5)}`}>
                {combinedConsonants.map((entry, idx) => renderEntryCard(entry, idx))}
              </div>
            </div>
          ) : activeSection ? (
            <div className="flex flex-col gap-3">
              <div className="px-0.5">
                <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                  {activeSection.title}
                </h3>
                <p className="m-0 mt-0.5 text-xs text-[var(--ink-secondary)]">
                  {activeSection.description}
                </p>
              </div>
              <div className={`grid gap-2.5 ${getGridColsClass(activeSection.columns)}`}>
                {activeSection.entries.map((entry, idx) => renderEntryCard(entry, idx))}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        /* QUICK QUIZ MODE */
        <div key={`quiz-${selectedSectionId}`} className="view-slide-forward mx-auto w-full max-w-2xl">
          {quizQuestion && (
            <div className="surface-card flex flex-col gap-5 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 sm:p-7">
              <div className="flex items-center justify-between text-xs text-[var(--ink-secondary)]">
                <span className="font-medium">{activeScopeTitle}</span>
                <span className="font-mono font-semibold tabular-nums text-[var(--ink-primary)]">
                  คะแนน: {quizCorrectCount} / {quizTotalCount}
                </span>
              </div>

              <div className="my-2 flex flex-col items-center gap-3 text-center">
                <span
                  className="rounded-full border px-2.5 py-0.5 text-xs font-medium"
                  style={KIND_BADGE[quizQuestion.target.kind].style}
                >
                  {KIND_BADGE[quizQuestion.target.kind].label}
                </span>
                <div className="display-word text-[var(--ink-primary)]">
                  {quizQuestion.target.symbol}
                </div>
                {audioSupported && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeakText(
                        `quiz-${quizQuestion.target.id}`,
                        quizQuestion.target.ttsText,
                        1,
                      )
                    }
                    className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 py-1.5 text-xs font-semibold text-[var(--accent-primary)]"
                  >
                    <IconVolume size={15} />
                    <span>ฟังเสียงใบ้</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {quizQuestion.choices.map((choice) => {
                  const isAnswered = selectedChoiceId !== null;
                  const isTarget = choice.id === quizQuestion.target.id;
                  const isPicked = choice.id === selectedChoiceId;

                  let style: React.CSSProperties | undefined;
                  if (isAnswered && isTarget) {
                    style = {
                      color: 'var(--status-good-fg)',
                      backgroundColor: 'var(--status-good-bg)',
                      borderColor: 'var(--status-good-border)',
                    };
                  } else if (isAnswered && isPicked && !isTarget) {
                    style = {
                      color: 'var(--status-again-fg)',
                      backgroundColor: 'var(--status-again-bg)',
                      borderColor: 'var(--status-again-border)',
                    };
                  }

                  return (
                    <button
                      key={choice.id}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleAnswerQuiz(choice)}
                      style={style}
                      className={`tactile-press flex min-h-[56px] cursor-pointer flex-col items-start justify-center gap-0.5 rounded-[var(--radius-md)] border px-4 py-2.5 text-left transition-colors disabled:cursor-default ${
                        !isAnswered
                          ? 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                          : !isTarget && !isPicked
                            ? 'border-[var(--border-hairline)] bg-[var(--bg-surface)] opacity-45'
                            : ''
                      }`}
                    >
                      <span className="flex w-full items-center justify-between font-mono text-sm font-semibold">
                        <span>{choice.romanization}</span>
                        {isAnswered && isTarget && <IconCheck size={15} />}
                      </span>
                      <span className="text-xs opacity-85">{choice.thaiHint}</span>
                    </button>
                  );
                })}
              </div>

              {selectedChoiceId !== null && (
                <div className="view-enter flex flex-col gap-3 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs text-[var(--ink-secondary)]">
                    {quizQuestion.target.example ? (
                      <>
                        ตัวอย่าง:{' '}
                        <span className="font-semibold text-[var(--ink-primary)]">
                          {quizQuestion.target.example.word}
                        </span>{' '}
                        ({quizQuestion.target.example.reading}) —{' '}
                        {quizQuestion.target.example.meaning}
                      </>
                    ) : (
                      quizQuestion.target.note || 'กดข้อถัดไปเพื่อฝึกต่อ'
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuiz}
                    className="tactile-press inline-flex min-h-[38px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--btn-primary-bg)] px-4 py-1.5 text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
                  >
                    <IconRefresh size={14} />
                    <span>ข้อถัดไป</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
