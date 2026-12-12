import { useLayoutEffect, useRef, useState, type FormEvent, type MouseEvent } from 'react';
import { AudioEqualizer } from '@/components/AudioEqualizer';
import {
  IconCheck,
  IconEye,
  IconEyeOff,
  IconNote,
  IconRotateCw,
  IconStar,
  IconVolume,
  IconVolumeSlow,
} from '@/components/Icons';
import type { Card, StudyDirection } from '@/domain/types';

export interface Flashcard3DProps {
  card: Card;
  sourceTag: string;
  studyDirection: StudyDirection;
  isFlipped: boolean;
  showReading: boolean;
  isSpeaking: boolean;
  activeRate: 1 | 0.7 | null;
  audioSupported: boolean;
  onFlip: () => void;
  onToggleReading: () => void;
  onSpeak: (text: string, rate: 1 | 0.7) => void;
  onToggleBookmark?: () => void;
  onSaveNote?: (note: string) => Promise<void> | void;
}

export function Flashcard3D({
  card,
  sourceTag,
  studyDirection,
  isFlipped,
  showReading,
  isSpeaking,
  activeRate,
  audioSupported,
  onFlip,
  onToggleReading,
  onSpeak,
  onToggleBookmark,
  onSaveNote,
}: Flashcard3DProps) {
  const [noteEditor, setNoteEditor] = useState<{
    cardId: string;
    draft: string;
  } | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);

  const card3dRef = useRef<HTMLDivElement>(null);
  const prevStateRef = useRef<{ cardId: string; isFlipped: boolean }>({
    cardId: card.id,
    isFlipped,
  });

  // Apply .is-flipping (will-change: transform) strictly during the 260ms flip
  // and remove it right after so Chromium never blurs CJK/Thai text at rest.
  useLayoutEffect(() => {
    const el = card3dRef.current;
    const prev = prevStateRef.current;
    prevStateRef.current = { cardId: card.id, isFlipped };

    if (!el) {
      return;
    }

    if (prev.cardId !== card.id) {
      el.classList.remove('is-flipping');
      return;
    }

    if (prev.isFlipped === isFlipped) {
      return;
    }

    el.classList.add('is-flipping');
    const timer = window.setTimeout(() => {
      el.classList.remove('is-flipping');
    }, 280);

    return () => {
      window.clearTimeout(timer);
      el.classList.remove('is-flipping');
    };
  }, [card.id, isFlipped]);

  const handleTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target === card3dRef.current && event.propertyName === 'transform') {
      card3dRef.current.classList.remove('is-flipping');
    }
  };

  const handleSurfaceClick = () => {
    onFlip();
  };

  const stopAndRun = (fn: () => void) => (event: MouseEvent) => {
    event.stopPropagation();
    fn();
  };

  const hasReading = card.reading.trim().length > 0;
  const hasExample = card.example.trim().length > 0;
  const hasExampleTrans = card.exampleTrans.trim().length > 0;
  const hasPos = card.pos.trim().length > 0;
  const hasNote = Boolean(card.note && card.note.trim().length > 0);
  const isEditingNote = noteEditor?.cardId === card.id;
  const noteDraft = isEditingNote ? noteEditor.draft : (card.note ?? '');

  const handleOpenNoteEditor = () => {
    setNoteEditor({ cardId: card.id, draft: card.note ?? '' });
  };

  const handleSaveNoteSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!onSaveNote || isSavingNote) {
      return;
    }
    setIsSavingNote(true);
    try {
      await onSaveNote(noteDraft);
      setNoteEditor(null);
    } finally {
      setIsSavingNote(false);
    }
  };

  const renderBookmarkButton = (tabIndex: number) =>
    onToggleBookmark ? (
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={stopAndRun(onToggleBookmark)}
        aria-pressed={Boolean(card.bookmarked)}
        aria-label={card.bookmarked ? 'ยกเลิกปักหมุดคำนี้' : 'ปักหมุดคำนี้'}
        title={
          card.bookmarked
            ? 'ปักหมุดแล้ว — คลิกเพื่อยกเลิก'
            : 'ปักหมุดคำศัพท์นี้'
        }
        className={`tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border transition-colors ${
          card.bookmarked
            ? 'border-[var(--status-hard-border)] bg-[var(--status-hard-bg)] text-[var(--status-hard-fg)]'
            : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-hint)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
        }`}
      >
        <IconStar size={15} filled={Boolean(card.bookmarked)} />
      </button>
    ) : null;

  const isNormalSpeaking = isSpeaking && activeRate === 1;
  const isSlowSpeaking = isSpeaking && activeRate === 0.7;

  const renderAudioControls = (tabIndex: number) => (
    <div
      className="flex flex-wrap items-center justify-center gap-2"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        tabIndex={tabIndex}
        disabled={!audioSupported}
        onClick={stopAndRun(() => onSpeak(card.word, 1))}
        aria-label="ฟังเสียงอ่านความเร็วปกติ 1.0x"
        aria-pressed={isNormalSpeaking}
        title={
          audioSupported
            ? 'ฟังเสียงอ่านปกติ (คีย์ลัด R)'
            : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'
        }
        className={`tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
          isNormalSpeaking
            ? 'border-[var(--accent-border)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
            : 'border-transparent bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:opacity-90'
        }`}
      >
        {isNormalSpeaking ? <AudioEqualizer /> : <IconVolume size={16} />}
        <span className="tabular-nums">1.0x</span>
      </button>

      <button
        type="button"
        tabIndex={tabIndex}
        disabled={!audioSupported}
        onClick={stopAndRun(() => onSpeak(card.word, 0.7))}
        aria-label="ฟังเสียงอ่านแบบช้า 0.7x"
        aria-pressed={isSlowSpeaking}
        title={
          audioSupported
            ? 'ฟังเสียงอ่านแบบช้า 0.7x'
            : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'
        }
        className={`tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
          isSlowSpeaking
            ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
            : 'border-transparent bg-[var(--bg-seg)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
        }`}
      >
        {isSlowSpeaking ? <AudioEqualizer /> : <IconVolumeSlow size={16} />}
        <span className="tabular-nums">0.7x</span>
      </button>
    </div>
  );

  const renderReadingToggle = (tabIndex: number) =>
    hasReading ? (
      <button
        type="button"
        tabIndex={tabIndex}
        onClick={stopAndRun(onToggleReading)}
        aria-pressed={showReading}
        className="tactile-press inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
      >
        {showReading ? <IconEyeOff size={14} /> : <IconEye size={14} />}
        <span>{showReading ? 'ซ่อนคำอ่าน' : 'แสดงคำอ่าน'}</span>
      </button>
    ) : null;

  const frontTabIndex = isFlipped ? -1 : 0;
  const backTabIndex = isFlipped ? 0 : -1;

  return (
    <div className="card-scene w-full">
      <div
        ref={card3dRef}
        onTransitionEnd={handleTransitionEnd}
        className={`card-3d w-full ${isFlipped ? 'is-flipped' : ''}`}
      >
        {/* Front Face */}
        <div
          aria-hidden={isFlipped}
          onClick={handleSurfaceClick}
          className="card-face-front liquid-glass-card surface-card flex min-h-[320px] cursor-pointer flex-col justify-between rounded-[var(--radius-lg)] p-5 sm:min-h-[360px] sm:p-7"
        >
          {/* Top metadata row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                {sourceTag}
              </span>
              {studyDirection === 'meaning-first' && hasPos && (
                <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-2 py-0.5 text-xs font-medium text-[var(--ink-hint)]">
                  {card.pos}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[var(--ink-hint)]">
                {studyDirection === 'word-first'
                  ? 'คำศัพท์ → ความหมาย'
                  : 'ความหมาย → คำศัพท์'}
              </span>
              {renderBookmarkButton(frontTabIndex)}
            </div>
          </div>

          {/* Main center content */}
          <div className="my-7 flex flex-col items-center justify-center gap-4 text-center">
            {studyDirection === 'word-first' ? (
              <>
                <div className="display-word max-w-full break-words text-[var(--ink-primary)]">
                  {card.word}
                </div>

                {hasReading && showReading && (
                  <p className="m-0 text-base font-medium text-[var(--ink-secondary)] sm:text-lg">
                    {card.reading}
                  </p>
                )}

                <div className="pt-1">{renderAudioControls(frontTabIndex)}</div>
              </>
            ) : (
              <>
                <div className="max-w-full break-words text-2xl font-semibold leading-snug text-[var(--ink-primary)] sm:text-3xl">
                  {card.meaning}
                </div>
                <p className="measure-prose m-0 text-sm text-[var(--ink-hint)]">
                  นึกคำศัพท์และเสียงอ่านให้ได้ก่อนพลิกดูเฉลย
                </p>
              </>
            )}
          </div>

          {/* Bottom flip CTA */}
          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <span className="text-xs text-[var(--ink-hint)]">
              คลิกที่การ์ดเพื่อดูเฉลย
            </span>
            <button
              type="button"
              tabIndex={frontTabIndex}
              onClick={stopAndRun(onFlip)}
              className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-4 py-1.5 text-sm font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              <span>แสดงคำตอบ</span>
              <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-xs leading-none opacity-85">
                Space
              </kbd>
            </button>
          </div>
        </div>

        {/* Back Face */}
        <div
          aria-hidden={!isFlipped}
          onClick={handleSurfaceClick}
          className="card-face-back liquid-glass-card surface-card flex min-h-[320px] cursor-pointer flex-col justify-between rounded-[var(--radius-lg)] p-5 sm:min-h-[360px] sm:p-7"
        >
          {/* Top metadata row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                {sourceTag}
              </span>
              {hasPos && (
                <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                  {card.pos}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {studyDirection === 'meaning-first' ? (
                renderReadingToggle(backTabIndex)
              ) : (
                <div
                  className="flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {card.word}
                  </span>
                  {hasReading && showReading && (
                    <span className="text-xs text-[var(--ink-secondary)]">
                      {card.reading}
                    </span>
                  )}
                  {audioSupported && (
                    <button
                      type="button"
                      tabIndex={backTabIndex}
                      onClick={stopAndRun(() => onSpeak(card.word, 1))}
                      aria-label="ฟังเสียงคำศัพท์อีกครั้ง"
                      title="ฟังเสียงคำศัพท์ (คีย์ลัด R)"
                      className={`tactile-press inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] border ${
                        isSpeaking
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {isSpeaking ? <AudioEqualizer /> : <IconVolume size={15} />}
                    </button>
                  )}
                </div>
              )}
              {renderBookmarkButton(backTabIndex)}
            </div>
          </div>

          {/* Center answer & example content */}
          <div className="my-6 flex flex-col gap-5">
            {studyDirection === 'word-first' ? (
              <div className="space-y-1.5">
                <p className="m-0 text-xs font-medium text-[var(--ink-hint)]">
                  ความหมาย
                </p>
                <div className="break-words text-2xl font-semibold leading-snug text-[var(--ink-primary)] sm:text-3xl">
                  {card.meaning}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="display-word max-w-full break-words text-[var(--ink-primary)]">
                  {card.word}
                </div>
                {hasReading && showReading && (
                  <p className="m-0 text-base font-medium text-[var(--ink-secondary)] sm:text-lg">
                    {card.reading}
                  </p>
                )}
                {renderAudioControls(backTabIndex)}
                <p className="m-0 text-sm text-[var(--ink-secondary)]">
                  {card.meaning}
                </p>
              </div>
            )}

            {(hasExample || hasExampleTrans) && (
              <div className="border-t border-[var(--border-hairline)] pt-4">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--ink-hint)]">
                    ประโยคตัวอย่าง
                  </span>
                  {hasExample && audioSupported && (
                    <button
                      type="button"
                      tabIndex={backTabIndex}
                      onClick={stopAndRun(() => onSpeak(card.example, 1))}
                      aria-label="ฟังเสียงประโยคตัวอย่าง"
                      className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                    >
                      <IconVolume size={13} />
                      <span>ฟังประโยค</span>
                    </button>
                  )}
                </div>

                {hasExample && (
                  <p className="measure-prose m-0 break-words text-base font-medium leading-relaxed text-[var(--ink-primary)]">
                    {card.example}
                  </p>
                )}
                {hasExampleTrans && (
                  <p className="measure-prose mt-1 mb-0 break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {card.exampleTrans}
                  </p>
                )}
              </div>
            )}

            {(onSaveNote || hasNote) && (
              <div
                className="border-t border-[var(--border-hairline)] pt-3.5"
                onClick={(e) => e.stopPropagation()}
              >
                {isEditingNote ? (
                  <form
                    onSubmit={(e) => void handleSaveNoteSubmit(e)}
                    className="space-y-2"
                  >
                    <label
                      htmlFor={`flip-note-${card.id}`}
                      className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      <IconNote size={14} />
                      <span>โน้ตช่วยจำส่วนตัว</span>
                    </label>
                    <textarea
                      id={`flip-note-${card.id}`}
                      tabIndex={backTabIndex}
                      rows={2}
                      value={noteDraft}
                      onChange={(e) =>
                        setNoteEditor({ cardId: card.id, draft: e.target.value })
                      }
                      placeholder="เขียนคำช่วยจำ จุดสังเกต หรือบริบทเพิ่มเติม..."
                      autoFocus
                      className="w-full resize-none rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        tabIndex={backTabIndex}
                        onClick={() => setNoteEditor(null)}
                        className="tactile-press inline-flex min-h-[30px] cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="submit"
                        tabIndex={backTabIndex}
                        disabled={isSavingNote}
                        className="tactile-press inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3 py-1 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:opacity-50"
                      >
                        <IconCheck size={13} />
                        <span>{isSavingNote ? 'กำลังบันทึก...' : 'บันทึกโน้ต'}</span>
                      </button>
                    </div>
                  </form>
                ) : hasNote ? (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-hint)]">
                        <IconNote size={13} />
                        <span>โน้ตช่วยจำ</span>
                      </span>
                      <p className="m-0 whitespace-pre-wrap break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {card.note}
                      </p>
                    </div>
                    {onSaveNote && (
                      <button
                        type="button"
                        tabIndex={backTabIndex}
                        onClick={handleOpenNoteEditor}
                        className="tactile-press shrink-0 cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                      >
                        แก้ไข
                      </button>
                    )}
                  </div>
                ) : (
                  <button
                    type="button"
                    tabIndex={backTabIndex}
                    onClick={handleOpenNoteEditor}
                    className="tactile-press inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--ink-hint)] hover:text-[var(--ink-primary)]"
                  >
                    <IconNote size={14} />
                    <span>เพิ่มโน้ตช่วยจำ</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Bottom bar */}
          <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
            <span className="text-xs text-[var(--ink-hint)]">
              ประเมินความจำด้วยปุ่ม 1–4 ด้านล่าง
            </span>
            <button
              type="button"
              tabIndex={backTabIndex}
              onClick={stopAndRun(onFlip)}
              className="tactile-press inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              <IconRotateCw size={14} />
              <span>ดูด้านหน้า</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
