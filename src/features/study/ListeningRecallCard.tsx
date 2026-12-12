import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AudioEqualizer } from '@/components/AudioEqualizer';
import {
  IconCheck,
  IconEye,
  IconEyeOff,
  IconHeadphones,
  IconNote,
  IconStar,
  IconVolume,
  IconVolumeSlow,
} from '@/components/Icons';
import type { Card } from '@/domain/types';

export interface ListeningRecallCardProps {
  card: Card;
  sourceTag: string;
  showReading?: boolean;
  isRevealed: boolean;
  isSpeaking: boolean;
  activeRate: 1 | 0.7 | null;
  audioSupported: boolean;
  onReveal: () => void;
  onToggleReading?: () => void;
  onSpeak: (text: string, rate: 1 | 0.7) => void;
  onToggleBookmark?: () => void;
  onSaveNote?: (note: string) => Promise<void> | void;
}

export function ListeningRecallCard({
  card,
  sourceTag,
  showReading = true,
  isRevealed,
  isSpeaking,
  activeRate,
  audioSupported,
  onReveal,
  onToggleReading,
  onSpeak,
  onToggleBookmark,
  onSaveNote,
}: ListeningRecallCardProps) {
  const [noteEditor, setNoteEditor] = useState<{
    cardId: string;
    draft: string;
  } | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);

  const autoPlayedCardIdRef = useRef<string | null>(null);
  const onSpeakRef = useRef(onSpeak);
  useEffect(() => {
    onSpeakRef.current = onSpeak;
  }, [onSpeak]);

  // Auto-play audio once when a new card mounts in Listening mode.
  useEffect(() => {
    if (!audioSupported) {
      return;
    }
    const timer = window.setTimeout(() => {
      if (autoPlayedCardIdRef.current === card.id) {
        return;
      }
      autoPlayedCardIdRef.current = card.id;
      onSpeakRef.current(card.word, 1);
    }, 120);

    return () => {
      window.clearTimeout(timer);
    };
  }, [audioSupported, card.id, card.word]);

  const isEditingNote = noteEditor?.cardId === card.id;
  const noteDraft = isEditingNote ? noteEditor.draft : (card.note ?? '');
  const hasNote = Boolean(card.note && card.note.trim().length > 0);

  const hasReading = card.reading.trim().length > 0;
  const hasPos = card.pos.trim().length > 0;
  const hasExample = card.example.trim().length > 0;
  const hasExampleTrans = card.exampleTrans.trim().length > 0;

  const isNormalSpeaking = isSpeaking && activeRate === 1;
  const isSlowSpeaking = isSpeaking && activeRate === 0.7;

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

  return (
    <div className="liquid-glass-card flex min-h-[320px] w-full flex-col justify-between rounded-[var(--radius-lg)] p-5 sm:min-h-[360px] sm:p-7">
      {/* Top metadata row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
            {sourceTag}
          </span>
          {isRevealed && hasPos && (
            <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
              {card.pos}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-hint)]">
            <IconHeadphones size={14} />
            <span>ฝึกฟัง</span>
          </span>

          {onToggleBookmark && (
            <button
              type="button"
              onClick={onToggleBookmark}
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
          )}
        </div>
      </div>

      {/* Center stage: Audio-first prompt OR Revealed details */}
      {!isRevealed ? (
        <div className="my-7 flex flex-col items-center justify-center gap-5 text-center">
          <div
            aria-hidden="true"
            className={`inline-flex h-16 w-16 items-center justify-center rounded-full border transition-colors ${
              isSpeaking
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]'
            }`}
          >
            {isSpeaking ? <AudioEqualizer size="md" /> : <IconHeadphones size={26} />}
          </div>

          <div className="space-y-1">
            <p className="m-0 text-base font-semibold text-[var(--ink-primary)] sm:text-lg">
              ฟังเสียงแล้วนึกคำศัพท์และความหมาย
            </p>
            <p className="m-0 text-xs text-[var(--ink-hint)]">
              {audioSupported
                ? 'ซ่อนตัวอักษรไว้เพื่อฝึกการฟังโดยตรง'
                : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={!audioSupported}
              onClick={() => onSpeak(card.word, 1)}
              aria-label="ฟังเสียงอ่านความเร็วปกติ 1.0x"
              aria-pressed={isNormalSpeaking}
              title={
                audioSupported
                  ? 'ฟังเสียงอ่านปกติ (คีย์ลัด R)'
                  : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'
              }
              className={`tactile-press inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border px-5 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                isNormalSpeaking
                  ? 'border-[var(--accent-border)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                  : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:opacity-90'
              }`}
            >
              {isNormalSpeaking ? <AudioEqualizer size="md" /> : <IconVolume size={17} />}
              <span className="tabular-nums">ฟังเสียง 1.0x</span>
            </button>

            <button
              type="button"
              disabled={!audioSupported}
              onClick={() => onSpeak(card.word, 0.7)}
              aria-label="ฟังเสียงอ่านแบบช้า 0.7x"
              aria-pressed={isSlowSpeaking}
              title={
                audioSupported
                  ? 'ฟังเสียงอ่านแบบช้า 0.7x'
                  : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'
              }
              className={`tactile-press inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                isSlowSpeaking
                  ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {isSlowSpeaking ? <AudioEqualizer size="md" /> : <IconVolumeSlow size={17} />}
              <span className="tabular-nums">ช้า 0.7x</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="view-enter my-6 flex flex-col gap-5">
          {/* Word, reading & audio replay */}
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="display-word max-w-full break-words text-[var(--ink-primary)]">
              {card.word}
            </div>
            {hasReading && showReading && (
              <p className="m-0 text-base font-medium text-[var(--ink-secondary)] sm:text-lg">
                {card.reading}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
              <button
                type="button"
                disabled={!audioSupported}
                onClick={() => onSpeak(card.word, 1)}
                aria-label="ฟังเสียงอ่านปกติ 1.0x"
                aria-pressed={isNormalSpeaking}
                className={`tactile-press inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                  isNormalSpeaking
                    ? 'border-[var(--accent-border)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]'
                    : 'border-transparent bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:opacity-90'
                }`}
              >
                {isNormalSpeaking ? <AudioEqualizer size="sm" /> : <IconVolume size={15} />}
                <span className="tabular-nums">1.0x</span>
              </button>

              <button
                type="button"
                disabled={!audioSupported}
                onClick={() => onSpeak(card.word, 0.7)}
                aria-label="ฟังเสียงอ่านแบบช้า 0.7x"
                aria-pressed={isSlowSpeaking}
                className={`tactile-press inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                  isSlowSpeaking
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isSlowSpeaking ? <AudioEqualizer size="sm" /> : <IconVolumeSlow size={15} />}
                <span className="tabular-nums">0.7x</span>
              </button>

              {hasReading && onToggleReading && (
                <button
                  type="button"
                  onClick={onToggleReading}
                  aria-pressed={showReading}
                  className="tactile-press inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                >
                  {showReading ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                  <span>{showReading ? 'ซ่อนคำอ่าน' : 'แสดงคำอ่าน'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Meaning */}
          <div className="space-y-1 border-t border-[var(--border-hairline)] pt-4">
            <p className="m-0 text-xs font-medium text-[var(--ink-hint)]">
              ความหมาย
            </p>
            <div className="break-words text-xl font-semibold leading-snug text-[var(--ink-primary)] sm:text-2xl">
              {card.meaning}
            </div>
          </div>

          {/* Example sentence */}
          {(hasExample || hasExampleTrans) && (
            <div className="border-t border-[var(--border-hairline)] pt-4">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[var(--ink-hint)]">
                  ประโยคตัวอย่าง
                </span>
                {hasExample && audioSupported && (
                  <button
                    type="button"
                    onClick={() => onSpeak(card.example, 1)}
                    aria-label="ฟังเสียงประโยคตัวอย่าง"
                    className="tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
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

          {/* Collapsible Personal Note */}
          {(onSaveNote || hasNote) && (
            <div className="border-t border-[var(--border-hairline)] pt-3.5">
              {isEditingNote ? (
                <form onSubmit={(e) => void handleSaveNoteSubmit(e)} className="space-y-2">
                  <label
                    htmlFor={`listen-note-${card.id}`}
                    className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]"
                  >
                    <IconNote size={14} />
                    <span>โน้ตช่วยจำส่วนตัว</span>
                  </label>
                  <textarea
                    id={`listen-note-${card.id}`}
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
                      onClick={() => setNoteEditor(null)}
                      className="tactile-press inline-flex min-h-[30px] cursor-pointer items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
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
      )}

      {/* Bottom action bar */}
      <div className="flex items-center justify-between border-t border-[var(--border-hairline)] pt-4">
        {!isRevealed ? (
          <>
            <span className="text-xs text-[var(--ink-hint)]">
              กด R เพื่อฟังซ้ำได้ตลอดเวลา
            </span>
            <button
              type="button"
              onClick={onReveal}
              className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-4 py-1.5 text-sm font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              <span>เปิดเฉลย</span>
              <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-xs leading-none opacity-85">
                Space
              </kbd>
            </button>
          </>
        ) : (
          <span className="text-xs text-[var(--ink-hint)]">
            ประเมินความจำด้วยปุ่ม 1–4 ด้านล่าง
          </span>
        )}
      </div>
    </div>
  );
}
