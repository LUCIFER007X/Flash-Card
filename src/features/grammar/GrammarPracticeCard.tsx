import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from 'react';
import {
  IconAlertCircle,
  IconCheckCircle,
  IconEye,
  IconEyeOff,
  IconRotateCw,
  IconVolume,
  IconVolumeSlow,
} from '@/components/Icons';
import { checkTypedAnswer } from '@/domain/queue';
import { previewRatings } from '@/domain/srs';
import type { GrammarPoint, Language, RatingValue } from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';
import { useKeyboardStudy } from '@/hooks/useKeyboardStudy';
import {
  buildCompletedClozeSentence,
  GRAMMAR_STATUS_META,
  hasValidCloze,
  splitClozePrompt,
} from './grammarHelpers';

export type GrammarPracticeMode = 'flip' | 'cloze';

export interface GrammarPracticeCardProps {
  point: GrammarPoint;
  language: Language;
  levelLabel: string;
  mode: GrammarPracticeMode;
  disabled?: boolean;
  onRate: (rating: RatingValue) => void;
}

interface RatingButtonConfig {
  rating: RatingValue;
  label: string;
  thaiHint: string;
  fgVar: string;
  bgVar: string;
  borderVar: string;
}

const RATING_CONFIGS: readonly RatingButtonConfig[] = [
  {
    rating: 1,
    label: 'Again',
    thaiHint: 'ลืม',
    fgVar: 'var(--status-again-fg)',
    bgVar: 'var(--status-again-bg)',
    borderVar: 'var(--status-again-border)',
  },
  {
    rating: 2,
    label: 'Hard',
    thaiHint: 'ยาก',
    fgVar: 'var(--status-hard-fg)',
    bgVar: 'var(--status-hard-bg)',
    borderVar: 'var(--status-hard-border)',
  },
  {
    rating: 3,
    label: 'Good',
    thaiHint: 'จำได้',
    fgVar: 'var(--status-good-fg)',
    bgVar: 'var(--status-good-bg)',
    borderVar: 'var(--status-good-border)',
  },
  {
    rating: 4,
    label: 'Easy',
    thaiHint: 'ง่ายมาก',
    fgVar: 'var(--status-easy-fg)',
    bgVar: 'var(--status-easy-bg)',
    borderVar: 'var(--status-easy-border)',
  },
];

function AudioEqualizer() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
    </span>
  );
}

interface GrammarRatingBarProps {
  point: GrammarPoint;
  disabled: boolean;
  recommendedRating?: RatingValue | null;
  onRate: (rating: RatingValue) => void;
}

function GrammarRatingBar({
  point,
  disabled,
  recommendedRating = null,
  onRate,
}: GrammarRatingBarProps) {
  const previews = useMemo(() => previewRatings(point.srs), [point.srs]);

  return (
    <div role="group" aria-label="ประเมินความจำไวยากรณ์ FSRS" className="w-full">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {RATING_CONFIGS.map((cfg) => {
          const preview = previews[cfg.rating];
          const isRecommended = recommendedRating === cfg.rating;

          return (
            <button
              key={cfg.rating}
              type="button"
              disabled={disabled}
              onClick={() => onRate(cfg.rating)}
              style={{
                color: cfg.fgVar,
                backgroundColor: cfg.bgVar,
                borderColor: cfg.borderVar,
              }}
              className={`tactile-press flex min-h-[60px] cursor-pointer flex-col items-start justify-between gap-1.5 rounded-[var(--radius-md)] border px-3.5 py-2.5 text-left transition-opacity disabled:cursor-not-allowed disabled:opacity-50 ${
                isRecommended
                  ? 'ring-2 ring-[var(--accent-primary)] ring-offset-1 ring-offset-[var(--bg-canvas)]'
                  : ''
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-sm font-semibold leading-none">{cfg.label}</span>
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded border border-current/30 px-1 font-mono text-xs leading-none tabular-nums">
                  {cfg.rating}
                </kbd>
              </div>
              <div className="flex w-full items-center justify-between gap-2 text-xs">
                <span className="opacity-85">{cfg.thaiHint}</span>
                <span className="font-mono font-medium tabular-nums">
                  {preview.intervalLabel}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface FlipPracticeInnerProps {
  point: GrammarPoint;
  language: Language;
  levelLabel: string;
  disabled: boolean;
  fallbackFromCloze: boolean;
  onRate: (rating: RatingValue) => void;
}

function FlipPracticeInner({
  point,
  language,
  levelLabel,
  disabled,
  fallbackFromCloze,
  onRate,
}: FlipPracticeInnerProps) {
  const { isSupported: audioSupported, isSpeaking, activeRate, speak, stop } = useAudioTts();
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFormulaHint, setShowFormulaHint] = useState(false);
  const [speakingExampleIdx, setSpeakingExampleIdx] = useState<number | null>(null);

  const card3dRef = useRef<HTMLDivElement>(null);
  const prevStateRef = useRef<{ pointId: string; isFlipped: boolean }>({
    pointId: point.id,
    isFlipped,
  });

  // Apply .is-flipping (will-change: transform) strictly during the 260ms flip
  // so Chromium keeps CJK/Thai text crisp at rest.
  useLayoutEffect(() => {
    const el = card3dRef.current;
    const prev = prevStateRef.current;
    prevStateRef.current = { pointId: point.id, isFlipped };

    if (!el) {
      return;
    }

    if (prev.pointId !== point.id) {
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
  }, [point.id, isFlipped]);

  const handleTransitionEnd = (event: React.TransitionEvent<HTMLDivElement>) => {
    if (event.target === card3dRef.current && event.propertyName === 'transform') {
      card3dRef.current.classList.remove('is-flipping');
    }
  };

  const handleFlip = useCallback(() => {
    if (disabled) {
      return;
    }
    setIsFlipped((prev) => !prev);
  }, [disabled]);

  const handleSpeak = useCallback(
    (text: string, idx: number, rate: 1 | 0.7) => {
      if (!audioSupported || !text.trim()) {
        return;
      }
      setSpeakingExampleIdx(idx);
      speak(text, language.ttsLang, {
        rate,
        voiceURI: language.preferredVoiceURI,
      });
    },
    [audioSupported, speak, language.ttsLang, language.preferredVoiceURI],
  );

  const handleRate = useCallback(
    (rating: RatingValue) => {
      if (disabled) {
        return;
      }
      stop();
      onRate(rating);
    },
    [disabled, stop, onRate],
  );

  const firstExampleSentence = point.examples[0]?.sentence ?? '';

  useKeyboardStudy({
    enabled: !disabled,
    isFlipped,
    mode: 'flip',
    canUndo: false,
    onFlip: handleFlip,
    onRate: handleRate,
    onReplayAudio: () => {
      if (firstExampleSentence) {
        handleSpeak(firstExampleSentence, 0, 1);
      }
    },
    onUndo: () => {},
  });

  const stopAndRun = (fn: () => void) => (event: MouseEvent) => {
    event.stopPropagation();
    fn();
  };

  const statusMeta = GRAMMAR_STATUS_META[point.status];
  const hasReading = Boolean(point.reading && point.reading.trim().length > 0);
  const hasFormula = point.formula.trim().length > 0;
  const visibleExamples = point.examples.slice(0, 2);

  const frontTabIndex = isFlipped ? -1 : 0;
  const backTabIndex = isFlipped ? 0 : -1;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      {fallbackFromCloze && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-2 text-xs text-[var(--ink-secondary)]"
        >
          <IconAlertCircle size={14} className="shrink-0 text-[var(--ink-hint)]" />
          <span>หัวข้อนี้ยังไม่มีโจทย์เติมคำ สลับเป็นโหมดพลิกการ์ดอัตโนมัติ</span>
        </div>
      )}

      <div className="card-scene w-full">
        <div
          ref={card3dRef}
          onTransitionEnd={handleTransitionEnd}
          className={`card-3d w-full ${isFlipped ? 'is-flipped' : ''}`}
        >
          {/* Front Face */}
          <div
            aria-hidden={isFlipped}
            onClick={handleFlip}
            className="card-face-front flex min-h-[320px] cursor-pointer flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-card-front)] p-5 sm:min-h-[360px] sm:p-7"
          >
            {/* Top metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
                  {levelLabel}
                </span>
                <span
                  className="inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-xs font-medium"
                  style={statusMeta.badgeStyle}
                >
                  {statusMeta.label}
                </span>
              </div>
              <span className="text-xs font-medium text-[var(--ink-hint)]">
                ไวยากรณ์ → ความหมาย &amp; การใช้
              </span>
            </div>

            {/* Center pattern + reading + formula hint toggle */}
            <div className="my-7 flex flex-col items-center justify-center gap-3.5 text-center">
              <div className="display-word max-w-full break-words text-2xl! font-semibold text-[var(--ink-primary)] sm:text-3xl!">
                {point.pattern}
              </div>

              {hasReading && (
                <p className="m-0 max-w-full break-words text-sm font-medium text-[var(--ink-secondary)] sm:text-base">
                  {point.reading}
                </p>
              )}

              {hasFormula && (
                <div
                  className="flex max-w-full flex-col items-center gap-2 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    tabIndex={frontTabIndex}
                    onClick={stopAndRun(() => setShowFormulaHint((v) => !v))}
                    aria-pressed={showFormulaHint}
                    className="tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                  >
                    {showFormulaHint ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                    <span>{showFormulaHint ? 'ซ่อนโครงสร้าง' : 'ดูคำใบ้โครงสร้าง'}</span>
                  </button>

                  {showFormulaHint && (
                    <div className="max-w-full overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-1.5 font-mono text-xs text-[var(--ink-primary)]">
                      {point.formula}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Flip CTA */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-4">
              <span className="text-xs text-[var(--ink-hint)]">
                คลิกที่การ์ดเพื่อดูเฉลย
              </span>
              <button
                type="button"
                tabIndex={frontTabIndex}
                onClick={stopAndRun(handleFlip)}
                className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-1.5 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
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
            onClick={handleFlip}
            className="card-face-back flex min-h-[320px] cursor-pointer flex-col justify-between rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-card-back)] p-5 sm:min-h-[360px] sm:p-7"
          >
            {/* Top row */}
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="break-words text-base font-semibold text-[var(--ink-primary)]">
                    {point.pattern}
                  </span>
                  {hasReading && (
                    <span className="break-words text-xs text-[var(--ink-secondary)]">
                      {point.reading}
                    </span>
                  )}
                </div>
                {hasFormula && (
                  <div className="inline-block max-w-full overflow-x-auto rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                    {point.formula}
                  </div>
                )}
              </div>

              <button
                type="button"
                tabIndex={backTabIndex}
                onClick={stopAndRun(handleFlip)}
                className="tactile-press inline-flex min-h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              >
                <IconRotateCw size={14} />
                <span>ดูด้านหน้า</span>
              </button>
            </div>

            {/* Meaning, explanation, first 2 examples */}
            <div className="my-5 flex flex-col gap-4">
              <div className="space-y-1">
                <span className="block text-xs font-medium text-[var(--ink-hint)]">
                  ความหมาย
                </span>
                <div className="break-words text-xl font-semibold leading-snug text-[var(--ink-primary)] sm:text-2xl">
                  {point.meaning}
                </div>
              </div>

              {point.explanation.trim().length > 0 && (
                <p className="measure-prose m-0 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
                  {point.explanation}
                </p>
              )}

              {visibleExamples.length > 0 && (
                <div
                  className="border-t border-[var(--border-hairline)] pt-3.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <span className="mb-2 block text-xs font-medium text-[var(--ink-hint)]">
                    ประโยคตัวอย่าง
                  </span>
                  <ul className="m-0 list-none divide-y divide-[var(--border-hairline)] p-0">
                    {visibleExamples.map((ex, idx) => {
                      const isThisSpeaking = isSpeaking && speakingExampleIdx === idx;
                      const isNormalSpeaking = isThisSpeaking && activeRate === 1;
                      const isSlowSpeaking = isThisSpeaking && activeRate === 0.7;

                      return (
                        <li
                          key={`${point.id}-flip-ex-${idx}`}
                          className="space-y-1.5 py-2.5 first:pt-0 last:pb-0"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <p className="measure-prose m-0 break-words text-sm font-medium leading-relaxed text-[var(--ink-primary)] sm:text-base">
                                {ex.sentence}
                              </p>
                              {ex.reading && ex.reading.trim().length > 0 && (
                                <p className="measure-prose m-0 break-words text-xs text-[var(--ink-hint)]">
                                  {ex.reading}
                                </p>
                              )}
                              <p className="measure-prose m-0 break-words text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                                {ex.translation}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1.5">
                              <button
                                type="button"
                                tabIndex={backTabIndex}
                                disabled={!audioSupported}
                                onClick={stopAndRun(() => handleSpeak(ex.sentence, idx, 1))}
                                aria-label={`ฟังเสียงประโยคตัวอย่างที่ ${idx + 1} ความเร็ว 1.0x`}
                                className={`tactile-press inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                                  isNormalSpeaking
                                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                                }`}
                              >
                                {isNormalSpeaking ? <AudioEqualizer /> : <IconVolume size={13} />}
                                <span className="tabular-nums">1.0x</span>
                              </button>
                              <button
                                type="button"
                                tabIndex={backTabIndex}
                                disabled={!audioSupported}
                                onClick={stopAndRun(() => handleSpeak(ex.sentence, idx, 0.7))}
                                aria-label={`ฟังเสียงประโยคตัวอย่างที่ ${idx + 1} ความเร็วช้า 0.7x`}
                                className={`tactile-press inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                                  isSlowSpeaking
                                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                                }`}
                              >
                                {isSlowSpeaking ? (
                                  <AudioEqualizer />
                                ) : (
                                  <IconVolumeSlow size={13} />
                                )}
                                <span className="tabular-nums">0.7x</span>
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>

            <div className="border-t border-[var(--border-hairline)] pt-3">
              <span className="text-xs text-[var(--ink-hint)]">
                ประเมินความจำด้วยปุ่ม 1–4 ด้านล่าง
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4-level FSRS Rating Bar revealed after flip */}
      {isFlipped && (
        <GrammarRatingBar point={point} disabled={disabled} onRate={handleRate} />
      )}
    </div>
  );
}

type ClozeStatus = 'idle' | 'correct' | 'wrong' | 'gave-up';

interface ClozePracticeInnerProps {
  point: GrammarPoint;
  language: Language;
  levelLabel: string;
  disabled: boolean;
  onRate: (rating: RatingValue) => void;
}

function ClozePracticeInner({
  point,
  language,
  levelLabel,
  disabled,
  onRate,
}: ClozePracticeInnerProps) {
  const cloze = point.cloze!;
  const { isSupported: audioSupported, isSpeaking, activeRate, speak, stop } = useAudioTts();

  const [typedValue, setTypedValue] = useState('');
  const [status, setStatus] = useState<ClozeStatus>('idle');
  const [showHint, setShowHint] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const continueBtnRef = useRef<HTMLButtonElement>(null);
  const shakeTimerRef = useRef<number | null>(null);

  const isRevealed = status !== 'idle';
  const recommendedRating: RatingValue = status === 'correct' ? 3 : 1;

  const promptParts = useMemo(() => splitClozePrompt(cloze.prompt), [cloze.prompt]);
  const completedSentence = useMemo(
    () => buildCompletedClozeSentence(cloze.prompt, cloze.answer),
    [cloze.prompt, cloze.answer],
  );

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
      }, 280);
    });
  };

  const handleSpeakSentence = useCallback(
    (rate: 1 | 0.7) => {
      if (!audioSupported || !completedSentence.trim()) {
        return;
      }
      speak(completedSentence, language.ttsLang, {
        rate,
        voiceURI: language.preferredVoiceURI,
      });
    },
    [audioSupported, completedSentence, speak, language.ttsLang, language.preferredVoiceURI],
  );

  const handleRate = useCallback(
    (rating: RatingValue) => {
      if (disabled) {
        return;
      }
      stop();
      onRate(rating);
    },
    [disabled, stop, onRate],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (disabled) {
      return;
    }

    if (isRevealed) {
      handleRate(recommendedRating);
      return;
    }

    if (typedValue.trim().length === 0) {
      setValidationError('กรุณาพิมพ์คำตอบในช่องว่างก่อนตรวจ หรือกด "ยอมแพ้ / ดูเฉลย"');
      inputRef.current?.focus();
      return;
    }

    setValidationError(null);
    const result = checkTypedAnswer({
      input: typedValue,
      expected: cloze.answer,
      languageCode: language.code,
    });

    if (result.isCorrect) {
      setStatus('correct');
    } else {
      setStatus('wrong');
      triggerShake();
    }

    focusContinueAfterReveal();
  };

  const handleGiveUp = () => {
    if (isRevealed || disabled) {
      return;
    }
    setValidationError(null);
    setStatus('gave-up');
    focusContinueAfterReveal();
  };

  useKeyboardStudy({
    enabled: !disabled,
    isFlipped: isRevealed,
    mode: 'type',
    canUndo: false,
    onFlip: () => {},
    onRate: handleRate,
    onReplayAudio: () => {
      if (isRevealed) {
        handleSpeakSentence(1);
      }
    },
    onUndo: () => {},
  });

  const statusMeta = GRAMMAR_STATUS_META[point.status];
  const hintText =
    cloze.hint && cloze.hint.trim().length > 0
      ? cloze.hint.trim()
      : point.formula.trim().length > 0
        ? `โครงสร้าง: ${point.formula}`
        : null;
  const isNormalSpeaking = isSpeaking && activeRate === 1;
  const isSlowSpeaking = isSpeaking && activeRate === 0.7;

  return (
    <div className="flex w-full min-w-0 flex-col gap-4">
      <div
        className={`w-full rounded-[var(--radius-lg)] border border-[var(--border-hairline)] bg-[var(--bg-card-front)] p-5 sm:p-7 ${
          isShaking ? 'animate-typing-shake' : ''
        }`}
      >
        {/* Top Metadata */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] tabular-nums">
              {levelLabel}
            </span>
            <span
              className="inline-flex items-center rounded-[var(--radius-sm)] border px-2 py-0.5 text-xs font-medium"
              style={statusMeta.badgeStyle}
            >
              {statusMeta.label}
            </span>
          </div>
          <span className="text-xs font-medium text-[var(--ink-hint)]">
            เติมคำในช่องว่าง (Cloze)
          </span>
        </div>

        {/* Cloze Prompt & Meaning Cue */}
        <div className="my-6 space-y-3 text-center">
          <p className="measure-prose mx-auto m-0 break-words text-xl font-semibold leading-relaxed text-[var(--ink-primary)] sm:text-2xl">
            {promptParts.before}
            {isRevealed ? (
              <span
                className="mx-1 inline-block rounded-[var(--radius-sm)] border px-2 py-0.5 font-semibold"
                style={{
                  color: 'var(--status-good-fg)',
                  backgroundColor: 'var(--status-good-bg)',
                  borderColor: 'var(--status-good-border)',
                }}
              >
                {cloze.answer}
              </span>
            ) : (
              <span className="mx-1 inline-block rounded-[var(--radius-sm)] border-b-2 border-[var(--accent-primary)] bg-[var(--accent-soft)] px-2.5 py-0.5 font-mono text-base font-semibold text-[var(--accent-primary)] sm:text-lg">
                {promptParts.hasBlank ? promptParts.blank : '___'}
              </span>
            )}
            {promptParts.after}
          </p>

          <p className="measure-prose mx-auto m-0 break-words text-sm font-medium text-[var(--ink-secondary)]">
            ความหมาย: {point.meaning}
          </p>

          {hintText && !isRevealed && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                aria-pressed={showHint}
                className="tactile-press inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              >
                {showHint ? <IconEyeOff size={14} /> : <IconEye size={14} />}
                <span>{showHint ? 'ซ่อนคำใบ้' : 'ดูคำใบ้'}</span>
              </button>

              {showHint && (
                <p className="m-0 max-w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-1.5 text-xs text-[var(--ink-secondary)]">
                  {hintText}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3" noValidate>
          <div className="space-y-1.5">
            <label
              htmlFor={`grammar-cloze-${point.id}`}
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              พิมพ์คำหรือรูปไวยากรณ์ที่หายไป ({language.name})
            </label>
            <input
              ref={inputRef}
              id={`grammar-cloze-${point.id}`}
              type="text"
              value={typedValue}
              disabled={isRevealed || disabled}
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
              placeholder="พิมพ์คำตอบในช่องว่าง แล้วกด Enter..."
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

          {!isRevealed && (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={disabled}
                onClick={handleGiveUp}
                className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <span>ยอมแพ้ / ดูเฉลย</span>
              </button>

              <button
                type="submit"
                disabled={disabled}
                className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-1.5 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
              >
                <span>ตรวจคำตอบ</span>
                <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-xs leading-none opacity-85">
                  Enter
                </kbd>
              </button>
            </div>
          )}
        </form>

        {/* Feedback & Revealed Details */}
        {isRevealed && (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              aria-live="polite"
              className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              style={
                status === 'correct'
                  ? {
                      color: 'var(--status-good-fg)',
                      backgroundColor: 'var(--status-good-bg)',
                      borderColor: 'var(--status-good-border)',
                    }
                  : status === 'wrong'
                    ? {
                        color: 'var(--status-again-fg)',
                        backgroundColor: 'var(--status-again-bg)',
                        borderColor: 'var(--status-again-border)',
                      }
                    : {
                        color: 'var(--ink-secondary)',
                        backgroundColor: 'var(--bg-surface-alt)',
                        borderColor: 'var(--border-strong)',
                      }
              }
            >
              <div className="flex items-start gap-2.5">
                {status === 'correct' ? (
                  <IconCheckCircle size={18} className="mt-0.5 shrink-0" />
                ) : (
                  <IconAlertCircle size={18} className="mt-0.5 shrink-0" />
                )}
                <div className="space-y-0.5 text-sm">
                  <p className="m-0 font-semibold">
                    {status === 'correct'
                      ? 'ถูกต้อง! เติมรูปไวยากรณ์ได้แม่นยำ'
                      : status === 'wrong'
                        ? `ยังไม่ตรง — คำตอบที่ถูกต้องคือ "${cloze.answer}"`
                        : `เฉลยคำตอบคือ "${cloze.answer}"`}
                  </p>
                </div>
              </div>

              <button
                ref={continueBtnRef}
                type="button"
                disabled={disabled}
                onClick={() => handleRate(recommendedRating)}
                className="tactile-press inline-flex min-h-[36px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3.5 py-1.5 text-xs font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:opacity-50"
              >
                <span>
                  {status === 'correct' ? 'เลือก Good และไปต่อ' : 'เลือก Again และไปต่อ'}
                </span>
                <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-xs leading-none opacity-85">
                  Enter
                </kbd>
              </button>
            </div>

            {/* Completed Sentence + Audio + Grammar Explanation */}
            <div className="space-y-3.5 border-t border-[var(--border-hairline)] pt-4">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1 space-y-1">
                  <span className="block text-xs font-medium text-[var(--ink-hint)]">
                    ประโยคสมบูรณ์
                  </span>
                  <p className="measure-prose m-0 break-words text-base font-medium leading-relaxed text-[var(--ink-primary)]">
                    {completedSentence}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!audioSupported}
                    onClick={() => handleSpeakSentence(1)}
                    aria-label="ฟังเสียงประโยคสมบูรณ์ 1.0x"
                    title="ฟังเสียงอ่านปกติ (คีย์ลัด R)"
                    className={`tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                      isNormalSpeaking
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {isNormalSpeaking ? <AudioEqualizer /> : <IconVolume size={14} />}
                    <span className="tabular-nums">1.0x</span>
                  </button>
                  <button
                    type="button"
                    disabled={!audioSupported}
                    onClick={() => handleSpeakSentence(0.7)}
                    aria-label="ฟังเสียงประโยคสมบูรณ์ช้า 0.7x"
                    className={`tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium disabled:cursor-not-allowed disabled:opacity-45 ${
                      isSlowSpeaking
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {isSlowSpeaking ? <AudioEqualizer /> : <IconVolumeSlow size={14} />}
                    <span className="tabular-nums">0.7x</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 border-t border-[var(--border-hairline)] pt-3">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-sm font-semibold text-[var(--ink-primary)]">
                    {point.pattern}
                  </span>
                  {point.reading && point.reading.trim().length > 0 && (
                    <span className="text-xs text-[var(--ink-secondary)]">
                      {point.reading}
                    </span>
                  )}
                  {point.formula.trim().length > 0 && (
                    <span className="rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2 py-0.5 font-mono text-xs text-[var(--ink-secondary)]">
                      {point.formula}
                    </span>
                  )}
                </div>

                {point.explanation.trim().length > 0 && (
                  <p className="measure-prose m-0 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
                    {point.explanation}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4-level FSRS Rating Bar revealed after checking answer */}
      {isRevealed && (
        <GrammarRatingBar
          point={point}
          disabled={disabled}
          recommendedRating={recommendedRating}
          onRate={handleRate}
        />
      )}
    </div>
  );
}

export function GrammarPracticeCard({
  point,
  language,
  levelLabel,
  mode,
  disabled = false,
  onRate,
}: GrammarPracticeCardProps) {
  const canUseCloze = mode === 'cloze' && hasValidCloze(point);

  if (canUseCloze) {
    return (
      <ClozePracticeInner
        key={`${point.id}-cloze`}
        point={point}
        language={language}
        levelLabel={levelLabel}
        disabled={disabled}
        onRate={onRate}
      />
    );
  }

  return (
    <FlipPracticeInner
      key={`${point.id}-flip`}
      point={point}
      language={language}
      levelLabel={levelLabel}
      disabled={disabled}
      fallbackFromCloze={mode === 'cloze' && !hasValidCloze(point)}
      onRate={onRate}
    />
  );
}
