import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AudioEqualizer } from '@/components/AudioEqualizer';
import {
  IconAlertCircle,
  IconCheck,
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconNote,
  IconStar,
  IconVolume,
  IconVolumeSlow,
} from '@/components/Icons';
import { checkTypedAnswer } from '@/domain/queue';
import type { Card, RatingValue, StudyDirection } from '@/domain/types';

export interface TypingRecallCardProps {
  card: Card;
  sourceTag: string;
  languageCode: string;
  languageName: string;
  studyDirection: StudyDirection;
  showReading: boolean;
  isSpeaking: boolean;
  activeRate: 1 | 0.7 | null;
  audioSupported: boolean;
  onToggleReading: () => void;
  onSpeak: (text: string, rate: 1 | 0.7) => void;
  onRevealedChange: (revealed: boolean, recommendedRating: RatingValue | null) => void;
  onQuickRate: (rating: RatingValue) => void;
  onToggleBookmark?: () => void;
  onSaveNote?: (note: string) => Promise<void> | void;
}

type TypingStatus = 'idle' | 'correct' | 'wrong' | 'gave-up';

export function TypingRecallCard({
  card,
  sourceTag,
  languageCode,
  languageName,
  studyDirection,
  showReading,
  isSpeaking,
  activeRate,
  audioSupported,
  onToggleReading,
  onSpeak,
  onRevealedChange,
  onQuickRate,
  onToggleBookmark,
  onSaveNote,
}: TypingRecallCardProps) {
  const [typedValue, setTypedValue] = useState('');
  const [status, setStatus] = useState<TypingStatus>('idle');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);
  const [noteEditor, setNoteEditor] = useState<{
    cardId: string;
    draft: string;
  } | null>(null);
  const [isSavingNote, setIsSavingNote] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const continueBtnRef = useRef<HTMLButtonElement>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const isRevealed = status !== 'idle';
  // word-first ("Word → Meaning"): show word, type meaning; meaning-first ("Meaning → Word"): show meaning, type word.
  const isPromptWord = studyDirection === 'word-first';
  const expectedAnswer = isPromptWord ? card.meaning : card.word;
  const recommendedRating: RatingValue = status === 'correct' ? 3 : 1;

  useEffect(() => {
    inputRef.current?.focus();
    return () => {
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
    };
  }, []);

  const focusContinueAfterReveal = () => {
    inputRef.current?.blur();
    window.requestAnimationFrame(() => {
      continueBtnRef.current?.focus();
    });
  };

  const triggerShake = () => {
    setIsShaking(false);
    window.requestAnimationFrame(() => {
      setIsShaking(true);
      if (shakeTimerRef.current !== null) {
        window.clearTimeout(shakeTimerRef.current);
      }
      shakeTimerRef.current = window.setTimeout(() => {
        setIsShaking(false);
      }, 300);
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isRevealed) {
      onQuickRate(recommendedRating);
      return;
    }

    if (typedValue.trim().length === 0) {
      setValidationError('กรุณาพิมพ์คำตอบก่อนตรวจ หรือกด "ยอมแพ้ / ดูเฉลย"');
      inputRef.current?.focus();
      return;
    }

    setValidationError(null);
    const result = checkTypedAnswer({
      input: typedValue,
      expected: expectedAnswer,
      languageCode: isPromptWord ? 'TH' : languageCode,
      acceptSegments: isPromptWord,
    });

    if (result.isCorrect) {
      setStatus('correct');
      onRevealedChange(true, 3);
    } else {
      setStatus('wrong');
      triggerShake();
      onRevealedChange(true, 1);
    }

    focusContinueAfterReveal();
  };

  const handleGiveUp = () => {
    if (isRevealed) {
      return;
    }
    setValidationError(null);
    setStatus('gave-up');
    onRevealedChange(true, 1);
    focusContinueAfterReveal();
  };

  const hasReading = card.reading.trim().length > 0;
  const hasPos = card.pos.trim().length > 0;
  const hasExample = card.example.trim().length > 0;
  const hasExampleTrans = card.exampleTrans.trim().length > 0;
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

  const isNormalSpeaking = isSpeaking && activeRate === 1;
  const isSlowSpeaking = isSpeaking && activeRate === 0.7;

  const inputLabel = isPromptWord
    ? 'พิมพ์ความหมาย'
    : `พิมพ์คำศัพท์ (${languageName})`;

  const inputPlaceholder = isPromptWord
    ? 'พิมพ์ความหมาย (ไทยหรืออังกฤษ) แล้วกด Enter...'
    : `พิมพ์คำศัพท์ ${languageName} แล้วกด Enter...`;

  return (
    <div
      className={`liquid-glass-card w-full rounded-[var(--radius-lg)] p-5 sm:p-7 ${
        isShaking ? 'animate-typing-shake' : ''
      }`}
    >
      {/* Top row: source tag + POS + mode cue */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
            {sourceTag}
          </span>
          {hasPos && (
            <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
              {card.pos}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isPromptWord && hasReading && (
            <button
              type="button"
              onClick={onToggleReading}
              aria-pressed={showReading}
              className="tactile-press inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
            >
              {showReading ? <IconEyeOff size={14} /> : <IconEye size={14} />}
              <span>{showReading ? 'ซ่อนคำอ่าน' : 'แสดงคำอ่าน'}</span>
            </button>
          )}
          <span className="text-xs font-medium text-[var(--ink-hint)]">
            {isPromptWord ? 'พิมพ์ความหมาย' : 'พิมพ์คำศัพท์'}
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

      {/* Prompt area */}
      <div className="my-6 flex flex-col items-center gap-3 text-center">
        {!isPromptWord ? (
          <>
            <p className="m-0 text-xs font-medium text-[var(--ink-hint)]">
              ความหมายที่ต้องพิมพ์คำศัพท์ให้ตรง
            </p>
            <div className="max-w-full break-words text-2xl font-semibold leading-snug text-[var(--ink-primary)] sm:text-3xl">
              {card.meaning}
            </div>
          </>
        ) : (
          <>
            <div className="display-word max-w-full break-words text-[var(--ink-primary)]">
              {card.word}
            </div>
            {hasReading && showReading && (
              <p className="m-0 text-base font-medium text-[var(--ink-secondary)]">
                {card.reading}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                disabled={!audioSupported}
                onClick={() => onSpeak(card.word, 1)}
                aria-label="ฟังเสียงอ่าน 1.0x"
                className={`tactile-press inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                  isNormalSpeaking
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {isNormalSpeaking ? <AudioEqualizer /> : <IconVolume size={15} />}
                <span className="tabular-nums">1.0x</span>
              </button>
              <button
                type="button"
                disabled={!audioSupported}
                onClick={() => onSpeak(card.word, 0.7)}
                aria-label="ฟังเสียงอ่าน 0.7x"
                className={`tactile-press inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                  isSlowSpeaking
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isSlowSpeaking ? <AudioEqualizer /> : <IconVolumeSlow size={15} />}
                <span className="tabular-nums">0.7x</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <div className="space-y-1.5">
          <label
            htmlFor={`typing-answer-${card.id}`}
            className="block text-xs font-medium text-[var(--ink-secondary)]"
          >
            {inputLabel}
          </label>
          <input
            ref={inputRef}
            id={`typing-answer-${card.id}`}
            type="text"
            value={typedValue}
            disabled={isRevealed}
            onChange={(event) => {
              setTypedValue(event.target.value);
              if (validationError) {
                setValidationError(null);
              }
            }}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={inputPlaceholder}
            aria-invalid={Boolean(validationError) || status === 'wrong'}
            className={`w-full rounded-[var(--radius-md)] border px-4 py-3 text-base font-medium text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)] transition-colors disabled:opacity-90 ${
              status === 'correct'
                ? 'border-[var(--status-good-border)] bg-[var(--status-good-bg)]'
                : status === 'wrong'
                  ? 'border-[var(--status-again-border)] bg-[var(--status-again-bg)]'
                  : validationError
                    ? 'border-[var(--status-again-border)] bg-[var(--bg-surface)]'
                    : 'border-[var(--border-strong)] bg-[var(--bg-surface)] focus:border-[var(--accent-primary)]'
            }`}
          />
          {validationError && (
            <p
              role="alert"
              className="m-0 flex items-center gap-1.5 text-xs font-medium text-[var(--status-again-fg)]"
            >
              <IconAlertCircle size={14} />
              <span>{validationError}</span>
            </p>
          )}
        </div>

        {/* Action row while typing */}
        {!isRevealed && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              {!isPromptWord && (
                <button
                  type="button"
                  disabled={!audioSupported}
                  onClick={() => onSpeak(card.word, 1)}
                  title={
                    audioSupported
                      ? 'ฟังเสียงอ่านคำศัพท์เพื่อช่วยนึก'
                      : 'เบราว์เซอร์ไม่รองรับเสียงอ่าน'
                  }
                  className={`tactile-press inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                    isSpeaking
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {isSpeaking ? <AudioEqualizer /> : <IconVolume size={15} />}
                  <span>ขอฟังเสียงใบ้</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleGiveUp}
                className="tactile-press inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <span>ยอมแพ้ / ดูเฉลย</span>
              </button>
            </div>

            <button
              type="submit"
              className="tactile-press inline-flex min-h-[38px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-1.5 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              <span>ตรวจคำตอบ</span>
              <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-xs leading-none opacity-85">
                Enter
              </kbd>
            </button>
          </div>
        )}
      </form>

      {/* Feedback & revealed answer */}
      {isRevealed && (
        <div className="mt-5 space-y-4">
          {/* Semantic feedback strip */}
          <div
            role="status"
            aria-live="polite"
            className={`flex flex-col gap-2 rounded-[var(--radius-md)] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
              status === 'correct'
                ? 'border-[var(--status-good-border)] bg-[var(--status-good-bg)] text-[var(--status-good-fg)]'
                : status === 'wrong'
                  ? 'border-[var(--status-again-border)] bg-[var(--status-again-bg)] text-[var(--status-again-fg)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {status === 'correct' ? (
                <IconCheckCircle size={18} className="mt-0.5" />
              ) : (
                <IconAlertCircle size={18} className="mt-0.5" />
              )}
              <div className="space-y-0.5 text-sm">
                <p className="m-0 font-semibold">
                  {status === 'correct'
                    ? 'ถูกต้อง! จำคำนี้ได้แม่นยำ'
                    : status === 'wrong'
                      ? 'ยังไม่ตรง — ตรวจดูคำตอบที่ถูกต้องด้านล่าง'
                      : 'เปิดเฉลยคำตอบ'}
                </p>
                {status === 'wrong' && isPromptWord && (
                  <p className="m-0 text-xs opacity-90">
                    หากความหมายใกล้เคียงหรือเป็นคำพ้อง สามารถกดประเมิน Good (3) ได้
                  </p>
                )}
              </div>
            </div>

            <button
              ref={continueBtnRef}
              type="button"
              onClick={() => onQuickRate(recommendedRating)}
              className="tactile-press inline-flex min-h-[36px] shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
            >
              <span>
                {status === 'correct' ? 'เลือก Good และไปต่อ' : 'เลือก Again และไปต่อ'}
              </span>
              <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-xs leading-none opacity-85">
                Enter
              </kbd>
            </button>
          </div>

          {/* Revealed details separated by 1px hairline (never nested cards) */}
          <div className="space-y-4 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="m-0 text-xs font-medium text-[var(--ink-hint)]">
                  คำศัพท์และคำอ่าน
                </p>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="break-words text-2xl font-semibold text-[var(--ink-primary)] sm:text-3xl">
                    {card.word}
                  </span>
                  {hasReading && showReading && (
                    <span className="text-base text-[var(--ink-secondary)]">
                      {card.reading}
                    </span>
                  )}
                </div>
                <p className="m-0 text-sm font-medium text-[var(--ink-secondary)]">
                  {card.meaning}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {hasReading && (
                  <button
                    type="button"
                    onClick={onToggleReading}
                    aria-pressed={showReading}
                    className="tactile-press inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                  >
                    {showReading ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    <span>{showReading ? 'ซ่อนคำอ่าน' : 'แสดงคำอ่าน'}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={!audioSupported}
                  onClick={() => onSpeak(card.word, 1)}
                  aria-label="ฟังเสียงอ่านปกติ 1.0x"
                  className={`tactile-press inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                    isNormalSpeaking
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {isNormalSpeaking ? <AudioEqualizer /> : <IconVolume size={14} />}
                  <span className="tabular-nums">1.0x</span>
                </button>

                <button
                  type="button"
                  disabled={!audioSupported}
                  onClick={() => onSpeak(card.word, 0.7)}
                  aria-label="ฟังเสียงอ่านช้า 0.7x"
                  className={`tactile-press inline-flex min-h-[34px] items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                    isSlowSpeaking
                      ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {isSlowSpeaking ? <AudioEqualizer /> : <IconVolumeSlow size={14} />}
                  <span className="tabular-nums">0.7x</span>
                </button>
              </div>
            </div>

            {(hasExample || hasExampleTrans) && (
              <div className="border-t border-[var(--border-hairline)] pt-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[var(--ink-hint)]">
                    ประโยคตัวอย่าง
                  </span>
                  {hasExample && audioSupported && (
                    <button
                      type="button"
                      onClick={() => onSpeak(card.example, 1)}
                      className="tactile-press inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
                    >
                      <IconVolume size={13} />
                      <span>ฟังประโยค</span>
                    </button>
                  )}
                </div>
                {hasExample && (
                  <p className="measure-prose m-0 break-words text-sm font-medium leading-relaxed text-[var(--ink-primary)] sm:text-base">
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
              <div className="border-t border-[var(--border-hairline)] pt-3">
                {isEditingNote ? (
                  <form
                    onSubmit={(e) => void handleSaveNoteSubmit(e)}
                    className="space-y-2"
                  >
                    <label
                      htmlFor={`typing-note-${card.id}`}
                      className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      <IconNote size={14} />
                      <span>โน้ตช่วยจำส่วนตัว</span>
                    </label>
                    <textarea
                      id={`typing-note-${card.id}`}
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
        </div>
      )}
    </div>
  );
}
