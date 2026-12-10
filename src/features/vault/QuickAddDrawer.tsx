import { useMemo, useRef, useState } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheck,
  IconCheckCircle,
  IconPlus,
} from '@/components/Icons';
import type { DayPack, Language, Level } from '@/domain/types';
import { bulkImportCards } from '@/storage/repositories';

export interface QuickAddDrawerProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  levels: Level[];
  defaultLevelId: string;
  dayPacksByLevel: Record<string, DayPack[]>;
  defaultDayPackId?: string;
  wordsPerDayPack: number;
  onCreated: () => Promise<void>;
}

interface QuickAddFormProps {
  language: Language;
  levels: Level[];
  defaultLevelId: string;
  dayPacksByLevel: Record<string, DayPack[]>;
  defaultDayPackId?: string;
  wordsPerDayPack: number;
  onClose: () => void;
  onCreated: () => Promise<void>;
}

function getWordPlaceholder(code: string): { word: string; reading: string; example: string } {
  switch (code.toUpperCase()) {
    case 'JP':
      return {
        word: 'เช่น 準備',
        reading: 'เช่น じゅんび (junbi)',
        example: 'เช่น 会議の準備ができました。',
      };
    case 'KR':
      return {
        word: 'เช่น 준비',
        reading: 'เช่น junbi',
        example: 'เช่น 회의 준비가 끝났어요.',
      };
    default:
      return {
        word: 'เช่น resilient',
        reading: 'เช่น /rɪˈzɪl.jənt/',
        example: 'เช่น Small daily habits build resilient memory.',
      };
  }
}

function QuickAddForm({
  language,
  levels,
  defaultLevelId,
  dayPacksByLevel,
  defaultDayPackId,
  wordsPerDayPack,
  onClose,
  onCreated,
}: QuickAddFormProps) {
  const sortedLevels = useMemo(
    () => [...levels].sort((a, b) => a.order - b.order),
    [levels],
  );

  const initialLevelId = useMemo(() => {
    if (sortedLevels.some((lv) => lv.id === defaultLevelId)) {
      return defaultLevelId;
    }
    return sortedLevels[0]?.id ?? defaultLevelId;
  }, [sortedLevels, defaultLevelId]);

  const initialDayPackId = useMemo(() => {
    if (!defaultDayPackId) return '';
    const packs = dayPacksByLevel[initialLevelId] ?? [];
    return packs.some((p) => p.id === defaultDayPackId) ? defaultDayPackId : '';
  }, [dayPacksByLevel, initialLevelId, defaultDayPackId]);

  const [selectedLevelId, setSelectedLevelId] = useState(initialLevelId);
  const [selectedDayPackId, setSelectedDayPackId] = useState(initialDayPackId);
  const [word, setWord] = useState('');
  const [reading, setReading] = useState('');
  const [pos, setPos] = useState('');
  const [meaning, setMeaning] = useState('');
  const [example, setExample] = useState('');
  const [exampleTrans, setExampleTrans] = useState('');

  const [wordError, setWordError] = useState<string | null>(null);
  const [meaningError, setMeaningError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedNotice, setLastSavedNotice] = useState<{
    word: string;
    packLabel: string;
    createdNewPack: boolean;
    sessionCount: number;
  } | null>(null);

  const wordInputRef = useRef<HTMLInputElement>(null);

  const levelDayPacks = useMemo(() => {
    const packs = dayPacksByLevel[selectedLevelId] ?? [];
    return [...packs].sort((a, b) => a.dayNumber - b.dayNumber);
  }, [dayPacksByLevel, selectedLevelId]);

  const placeholders = getWordPlaceholder(language.code);

  async function saveCard(closeAfterSave: boolean) {
    const trimmedWord = word.trim();
    const trimmedMeaning = meaning.trim();

    let hasError = false;
    if (!trimmedWord) {
      setWordError('กรุณากรอกคำศัพท์');
      hasError = true;
    } else {
      setWordError(null);
    }

    if (!trimmedMeaning) {
      setMeaningError('กรุณากรอกความหมาย');
      hasError = true;
    } else {
      setMeaningError(null);
    }

    if (hasError) {
      setSubmitError('กรุณากรอกข้อมูลในช่องที่จำเป็นให้ครบถ้วน');
      return;
    }

    setSubmitError(null);
    setIsSaving(true);

    try {
      const result = await bulkImportCards({
        languageId: language.id,
        levelId: selectedLevelId,
        rows: [
          {
            word: trimmedWord,
            reading: reading.trim(),
            pos: pos.trim(),
            meaning: trimmedMeaning,
            example: example.trim(),
            exampleTrans: exampleTrans.trim(),
          },
        ],
        wordsPerDayPack,
        targetDayPackId: selectedDayPackId || undefined,
      });

      await onCreated();

      if (closeAfterSave) {
        onClose();
        return;
      }

      const assignedId = result.createdCards[0]?.dayPackId;
      const matchedNewPack = result.createdPacks.find((p) => p.id === assignedId);
      const matchedExistingPack = levelDayPacks.find((p) => p.id === assignedId);
      const packNumber = matchedNewPack?.dayNumber ?? matchedExistingPack?.dayNumber;
      const packLabel = packNumber !== undefined ? `Day ${packNumber}` : 'ชุดรายวัน';

      setLastSavedNotice((prev) => ({
        word: trimmedWord,
        packLabel,
        createdNewPack: Boolean(matchedNewPack),
        sessionCount: (prev?.sessionCount ?? 0) + 1,
      }));

      setWord('');
      setReading('');
      setPos('');
      setMeaning('');
      setExample('');
      setExampleTrans('');
      setIsSaving(false);
      requestAnimationFrame(() => {
        wordInputRef.current?.focus();
      });
    } catch {
      setSubmitError('บันทึกคำศัพท์ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      setIsSaving(false);
    }
  }

  function handleFormSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveCard(false);
  }

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4" noValidate>
      {lastSavedNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs"
          style={{
            color: 'var(--status-good-fg)',
            backgroundColor: 'var(--status-good-bg)',
            borderColor: 'var(--status-good-border)',
          }}
        >
          <div className="flex items-start gap-2">
            <IconCheckCircle size={16} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">
                เพิ่ม “{lastSavedNotice.word}” ลง {lastSavedNotice.packLabel} แล้ว
                {lastSavedNotice.createdNewPack ? ' (สร้างชุดใหม่)' : ''}
              </p>
              <p className="mt-0.5 opacity-90 tabular-nums">
                เพิ่มแล้ว {lastSavedNotice.sessionCount} คำในรอบนี้ — พิมพ์คำถัดไปได้เลย
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-medium"
            style={{
              borderColor: 'var(--status-good-border)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          >
            เสร็จสิ้น
          </button>
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <IconAlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Level & Day Pack Selection */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="quick-add-level" className="text-xs font-medium text-[var(--ink-secondary)]">
            ระดับภาษา
          </label>
          <select
            id="quick-add-level"
            value={selectedLevelId}
            onChange={(e) => {
              setSelectedLevelId(e.target.value);
              setSelectedDayPackId('');
            }}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          >
            {sortedLevels.map((lv) => (
              <option key={lv.id} value={lv.id}>
                {lv.label} — {lv.subtitle}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quick-add-daypack"
            className="text-xs font-medium text-[var(--ink-secondary)]"
          >
            ชุดรายวัน (Day Pack)
          </label>
          <select
            id="quick-add-daypack"
            value={selectedDayPackId}
            onChange={(e) => setSelectedDayPackId(e.target.value)}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)]"
          >
            <option value="">
              อัตโนมัติ — เติม Day ล่าสุด / สร้าง Day ใหม่เมื่อครบ {wordsPerDayPack} คำ
            </option>
            {levelDayPacks.map((pack) => (
              <option key={pack.id} value={pack.id}>
                Day {pack.dayNumber}
                {pack.title ? ` — ${pack.title}` : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Word (Required) */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="quick-add-word" className="text-xs font-medium text-[var(--ink-secondary)]">
          คำศัพท์ <span style={{ color: 'var(--status-again-fg)' }}>*</span>
        </label>
        <input
          ref={wordInputRef}
          id="quick-add-word"
          type="text"
          value={word}
          autoFocus
          onChange={(e) => {
            setWord(e.target.value);
            if (wordError) setWordError(null);
            if (submitError) setSubmitError(null);
          }}
          placeholder={placeholders.word}
          aria-invalid={Boolean(wordError)}
          aria-describedby={wordError ? 'quick-add-word-error' : undefined}
          className="w-full rounded-[var(--radius-sm)] border bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          style={{
            borderColor: wordError ? 'var(--status-again-border)' : 'var(--border-hairline)',
          }}
          required
        />
        {wordError && (
          <p id="quick-add-word-error" className="text-xs" style={{ color: 'var(--status-again-fg)' }}>
            {wordError}
          </p>
        )}
      </div>

      {/* Reading & POS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="quick-add-reading"
            className="text-xs font-medium text-[var(--ink-secondary)]"
          >
            คำอ่าน (Furigana / IPA / Romanization)
          </label>
          <input
            id="quick-add-reading"
            type="text"
            value={reading}
            onChange={(e) => setReading(e.target.value)}
            placeholder={placeholders.reading}
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="quick-add-pos" className="text-xs font-medium text-[var(--ink-secondary)]">
            ชนิดคำ (Part of Speech)
          </label>
          <input
            id="quick-add-pos"
            type="text"
            value={pos}
            onChange={(e) => setPos(e.target.value)}
            placeholder="เช่น นาม, กริยา, คุณศัพท์"
            className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          />
        </div>
      </div>

      {/* Meaning (Required) */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="quick-add-meaning"
          className="text-xs font-medium text-[var(--ink-secondary)]"
        >
          ความหมายภาษาไทย <span style={{ color: 'var(--status-again-fg)' }}>*</span>
        </label>
        <input
          id="quick-add-meaning"
          type="text"
          value={meaning}
          onChange={(e) => {
            setMeaning(e.target.value);
            if (meaningError) setMeaningError(null);
            if (submitError) setSubmitError(null);
          }}
          placeholder="เช่น การเตรียมตัว, ความยืดหยุ่น"
          aria-invalid={Boolean(meaningError)}
          aria-describedby={meaningError ? 'quick-add-meaning-error' : undefined}
          className="w-full rounded-[var(--radius-sm)] border bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
          style={{
            borderColor: meaningError ? 'var(--status-again-border)' : 'var(--border-hairline)',
          }}
          required
        />
        {meaningError && (
          <p
            id="quick-add-meaning-error"
            className="text-xs"
            style={{ color: 'var(--status-again-fg)' }}
          >
            {meaningError}
          </p>
        )}
      </div>

      {/* Example & Example Translation */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="quick-add-example"
          className="text-xs font-medium text-[var(--ink-secondary)]"
        >
          ประโยคตัวอย่าง (ไม่บังคับ)
        </label>
        <textarea
          id="quick-add-example"
          rows={2}
          value={example}
          onChange={(e) => setExample(e.target.value)}
          placeholder={placeholders.example}
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="quick-add-example-trans"
          className="text-xs font-medium text-[var(--ink-secondary)]"
        >
          คำแปลประโยคตัวอย่าง (ไม่บังคับ)
        </label>
        <textarea
          id="quick-add-example-trans"
          rows={2}
          value={exampleTrans}
          onChange={(e) => setExampleTrans(e.target.value)}
          placeholder="เช่น การเตรียมการประชุมเสร็จเรียบร้อยแล้ว"
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
        />
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isSaving}
          className="tactile-press rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] disabled:opacity-50"
        >
          ยกเลิก
        </button>

        <button
          type="submit"
          disabled={isSaving}
          className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
        >
          <IconPlus size={14} />
          <span>{isSaving ? 'กำลังบันทึก...' : 'เพิ่มคำถัดไป'}</span>
        </button>

        <button
          type="button"
          onClick={() => void saveCard(true)}
          disabled={isSaving}
          className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-4 py-2 text-xs font-medium disabled:opacity-50"
          style={{
            backgroundColor: 'var(--btn-primary-bg)',
            color: 'var(--btn-primary-fg)',
          }}
        >
          <IconCheck size={14} />
          <span>{isSaving ? 'กำลังบันทึก...' : 'บันทึกและปิด'}</span>
        </button>
      </div>
    </form>
  );
}

export function QuickAddDrawer({
  open,
  onClose,
  language,
  levels,
  defaultLevelId,
  dayPacksByLevel,
  defaultDayPackId,
  wordsPerDayPack,
  onCreated,
}: QuickAddDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="เพิ่มคำศัพท์ใหม่"
      subtitle={`${language.name} (${language.code}) · ${language.levelSystem}`}
    >
      {open && (
        <QuickAddForm
          key={`${language.id}-${defaultLevelId}-${defaultDayPackId ?? 'auto'}`}
          language={language}
          levels={levels}
          defaultLevelId={defaultLevelId}
          dayPacksByLevel={dayPacksByLevel}
          defaultDayPackId={defaultDayPackId}
          wordsPerDayPack={wordsPerDayPack}
          onClose={onClose}
          onCreated={onCreated}
        />
      )}
    </Drawer>
  );
}
