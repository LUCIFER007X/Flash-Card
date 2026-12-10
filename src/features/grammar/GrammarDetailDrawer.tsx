import { useEffect, useState } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheck,
  IconTarget,
  IconTrash,
  IconVolume,
  IconVolumeSlow,
} from '@/components/Icons';
import type { GrammarPoint, GrammarStatus, Language } from '@/domain/types';
import { useAudioTts } from '@/hooks/useAudioTts';
import { GRAMMAR_STATUS_META, GRAMMAR_STATUS_ORDER } from './grammarHelpers';

export interface GrammarDetailDrawerProps {
  point: GrammarPoint | null;
  open: boolean;
  language: Language;
  levelLabel: string;
  onClose: () => void;
  onChangeStatus: (grammarId: string, nextStatus: GrammarStatus) => Promise<void> | void;
  onPracticePoint: (point: GrammarPoint) => void;
  onDeletePoint?: (grammarId: string) => Promise<void> | void;
}

function AudioEqualizer() {
  return (
    <span className="inline-flex h-3.5 items-end gap-[2px]" aria-hidden="true">
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
      <span className="eq-bar h-3.5 w-[2.5px] rounded-full bg-current" />
    </span>
  );
}

interface GrammarDetailContentProps {
  point: GrammarPoint;
  language: Language;
  onChangeStatus: (grammarId: string, nextStatus: GrammarStatus) => Promise<void> | void;
  onPracticePoint: (point: GrammarPoint) => void;
  onDeletePoint?: (grammarId: string) => Promise<void> | void;
}

function GrammarDetailContent({
  point,
  language,
  onChangeStatus,
  onPracticePoint,
  onDeletePoint,
}: GrammarDetailContentProps) {
  const {
    isSupported: audioSupported,
    isSpeaking,
    activeRate,
    speak,
    stop: stopAudio,
  } = useAudioTts();
  const [speakingExampleIdx, setSpeakingExampleIdx] = useState<number | null>(null);
  const [speakingPattern, setSpeakingPattern] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<GrammarStatus | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [stopAudio]);

  const handleSpeakPattern = (rate: 1 | 0.7) => {
    if (!audioSupported || !point.pattern.trim()) {
      return;
    }
    setSpeakingExampleIdx(null);
    setSpeakingPattern(true);
    speak(point.pattern, language.ttsLang, {
      rate,
      voiceURI: language.preferredVoiceURI,
    });
  };

  const handleSpeakExample = (sentence: string, idx: number, rate: 1 | 0.7) => {
    if (!audioSupported || !sentence.trim()) {
      return;
    }
    setSpeakingPattern(false);
    setSpeakingExampleIdx(idx);
    speak(sentence, language.ttsLang, {
      rate,
      voiceURI: language.preferredVoiceURI,
    });
  };

  const handleStatusSelect = async (nextStatus: GrammarStatus) => {
    if (point.status === nextStatus || updatingStatus !== null) {
      return;
    }
    setActionError(null);
    setUpdatingStatus(nextStatus);
    try {
      await onChangeStatus(point.id, nextStatus);
    } catch {
      setActionError('ไม่สามารถอัปเดตสถานะได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!onDeletePoint || isDeleting) {
      return;
    }
    setActionError(null);
    setIsDeleting(true);
    try {
      stopAudio();
      await onDeletePoint(point.id);
    } catch {
      setActionError('ไม่สามารถลบหัวข้อไวยากรณ์นี้ได้ กรุณาลองใหม่อีกครั้ง');
      setIsDeleting(false);
    }
  };

  const hasReading = Boolean(point.reading && point.reading.trim().length > 0);
  const hasFormula = point.formula.trim().length > 0;
  const hasExplanation = point.explanation.trim().length > 0;

  return (
    <div className="flex min-w-0 flex-col gap-5 pb-2">
      {/* Pattern Title & Reading + Audio */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-1.5">
            <h3 className="display-word m-0 break-words text-2xl! font-semibold text-[var(--ink-primary)] sm:text-3xl!">
              {point.pattern}
            </h3>
            {hasReading && (
              <p className="m-0 break-words text-sm font-medium text-[var(--ink-secondary)]">
                {point.reading}
              </p>
            )}
          </div>
          {audioSupported && (
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSpeakPattern(1)}
                aria-label="ฟังเสียงอ่านรูปแบบไวยากรณ์ 1.0x"
                className={`tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSpeaking && speakingPattern && activeRate === 1
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {isSpeaking && speakingPattern && activeRate === 1 ? (
                  <AudioEqualizer />
                ) : (
                  <IconVolume size={14} />
                )}
                <span className="tabular-nums">1.0x</span>
              </button>
              <button
                type="button"
                onClick={() => handleSpeakPattern(0.7)}
                aria-label="ฟังเสียงอ่านรูปแบบไวยากรณ์แบบช้า 0.7x"
                className={`tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors ${
                  isSpeaking && speakingPattern && activeRate === 0.7
                    ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isSpeaking && speakingPattern && activeRate === 0.7 ? (
                  <AudioEqualizer />
                ) : (
                  <IconVolumeSlow size={14} />
                )}
                <span className="tabular-nums">0.7x</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Formation Formula Box */}
      {hasFormula && (
        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[var(--ink-hint)]">
            โครงสร้างการเชื่อม (Formula)
          </span>
          <div className="overflow-x-auto rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-2.5 font-mono text-xs leading-relaxed text-[var(--ink-primary)] sm:text-sm">
            {point.formula}
          </div>
        </div>
      )}

      {/* Meaning & Explanation */}
      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
        <div className="space-y-1">
          <span className="block text-xs font-medium text-[var(--ink-hint)]">
            ความหมาย
          </span>
          <p className="m-0 break-words text-base font-semibold leading-snug text-[var(--ink-primary)]">
            {point.meaning}
          </p>
        </div>

        {hasExplanation && (
          <div className="space-y-1">
            <span className="block text-xs font-medium text-[var(--ink-hint)]">
              คำอธิบายและวิธีใช้
            </span>
            <p className="measure-prose m-0 whitespace-pre-line break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
              {point.explanation}
            </p>
          </div>
        )}
      </div>

      {/* Status Quick Selector */}
      <div className="space-y-2 border-t border-[var(--border-hairline)] pt-4">
        <span className="block text-xs font-medium text-[var(--ink-hint)]">
          สถานะการเรียนรู้
        </span>
        <div
          role="group"
          aria-label="เปลี่ยนสถานะหัวข้อไวยากรณ์"
          className="grid grid-cols-3 gap-2"
        >
          {GRAMMAR_STATUS_ORDER.map((status) => {
            const meta = GRAMMAR_STATUS_META[status];
            const isActive = point.status === status;
            const isBusy = updatingStatus === status;

            return (
              <button
                key={status}
                type="button"
                disabled={updatingStatus !== null}
                onClick={() => void handleStatusSelect(status)}
                aria-pressed={isActive}
                style={
                  isActive
                    ? status === 'new'
                      ? {
                          color: 'var(--ink-primary)',
                          backgroundColor: 'var(--bg-active)',
                          borderColor: 'var(--border-strong)',
                        }
                      : meta.badgeStyle
                    : undefined
                }
                className={`tactile-press inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border px-2 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55 ${
                  isActive
                    ? ''
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isActive && <IconCheck size={13} />}
                <span>{isBusy ? 'บันทึก...' : meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs font-medium"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <IconAlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Examples Section */}
      <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-[var(--ink-hint)]">
            ประโยคตัวอย่าง
          </span>
          <span className="text-xs text-[var(--ink-hint)] tabular-nums">
            {point.examples.length} ประโยค
          </span>
        </div>

        {point.examples.length === 0 ? (
          <p className="m-0 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-3 text-xs text-[var(--ink-secondary)]">
            ยังไม่มีประโยคตัวอย่างสำหรับหัวข้อนี้
          </p>
        ) : (
          <ul className="m-0 list-none divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)] p-0">
            {point.examples.map((example, idx) => {
              const isThisSpeaking = isSpeaking && speakingExampleIdx === idx;
              const isNormalSpeaking = isThisSpeaking && activeRate === 1;
              const isSlowSpeaking = isThisSpeaking && activeRate === 0.7;

              return (
                <li key={`${point.id}-ex-${idx}`} className="space-y-2 py-3.5">
                  <div className="space-y-1">
                    <p className="measure-prose m-0 break-words text-sm font-medium leading-relaxed text-[var(--ink-primary)] sm:text-base">
                      {example.sentence}
                    </p>
                    {example.reading && example.reading.trim().length > 0 && (
                      <p className="measure-prose m-0 break-words text-xs leading-relaxed text-[var(--ink-hint)]">
                        {example.reading}
                      </p>
                    )}
                    <p className="measure-prose m-0 break-words text-sm leading-relaxed text-[var(--ink-secondary)]">
                      {example.translation}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      disabled={!audioSupported}
                      onClick={() => handleSpeakExample(example.sentence, idx, 1)}
                      aria-label={`ฟังเสียงประโยคตัวอย่างที่ ${idx + 1} ความเร็ว 1.0x`}
                      aria-pressed={isNormalSpeaking}
                      title={
                        audioSupported
                          ? 'ฟังเสียงอ่านปกติ 1.0x'
                          : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'
                      }
                      className={`tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                        isNormalSpeaking
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]'
                      }`}
                    >
                      {isNormalSpeaking ? <AudioEqualizer /> : <IconVolume size={14} />}
                      <span className="tabular-nums">1.0x</span>
                    </button>

                    <button
                      type="button"
                      disabled={!audioSupported}
                      onClick={() => handleSpeakExample(example.sentence, idx, 0.7)}
                      aria-label={`ฟังเสียงประโยคตัวอย่างที่ ${idx + 1} ความเร็วช้า 0.7x`}
                      aria-pressed={isSlowSpeaking}
                      title={
                        audioSupported
                          ? 'ฟังเสียงอ่านช้า 0.7x'
                          : 'เบราว์เซอร์นี้ไม่รองรับเสียงอ่าน Web Speech API'
                      }
                      className={`tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                        isSlowSpeaking
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {isSlowSpeaking ? <AudioEqualizer /> : <IconVolumeSlow size={14} />}
                      <span className="tabular-nums">0.7x</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Bottom Action CTA & Inline Delete Confirmation */}
      <div className="space-y-3 border-t border-[var(--border-hairline)] pt-4">
        <button
          type="button"
          onClick={() => {
            stopAudio();
            onPracticePoint(point);
          }}
          className="tactile-press inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2 text-sm font-medium text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
        >
          <IconTarget size={16} />
          <span>ฝึกไวยากรณ์ข้อนี้</span>
        </button>

        {onDeletePoint && (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            {confirmDelete ? (
              <div
                className="flex w-full flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs"
                style={{
                  color: 'var(--status-again-fg)',
                  backgroundColor: 'var(--status-again-bg)',
                  borderColor: 'var(--status-again-border)',
                }}
              >
                <span className="font-medium">ยืนยันลบหัวข้อไวยากรณ์นี้?</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void handleConfirmDelete()}
                    className="tactile-press cursor-pointer rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-semibold disabled:opacity-50"
                    style={{
                      color: 'var(--status-again-fg)',
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--status-again-border)',
                    }}
                  >
                    {isDeleting ? 'กำลังลบ...' : 'ยืนยันลบ'}
                  </button>
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => setConfirmDelete(false)}
                    className="tactile-press cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
                  >
                    ยกเลิก
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-transparent px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:border-[var(--status-again-border)] hover:bg-[var(--status-again-bg)] hover:text-[var(--status-again-fg)]"
              >
                <IconTrash size={14} />
                <span>ลบหัวข้อนี้</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function GrammarDetailDrawer({
  point,
  open,
  language,
  levelLabel,
  onClose,
  onChangeStatus,
  onPracticePoint,
  onDeletePoint,
}: GrammarDetailDrawerProps) {
  return (
    <Drawer
      open={open && point !== null}
      onClose={onClose}
      title={point ? point.pattern : 'รายละเอียดไวยากรณ์'}
      subtitle={point ? `${language.name} · ${levelLabel}` : undefined}
      widthClassName="w-full max-w-[480px]"
    >
      {point && (
        <GrammarDetailContent
          key={point.id}
          point={point}
          language={language}
          onChangeStatus={onChangeStatus}
          onPracticePoint={onPracticePoint}
          onDeletePoint={onDeletePoint}
        />
      )}
    </Drawer>
  );
}
