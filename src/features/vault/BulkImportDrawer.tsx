import { useMemo, useState } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheckCircle,
  IconRefresh,
  IconUpload,
} from '@/components/Icons';
import { planDayPackAssignments } from '@/domain/dayPack';
import { parseDelimitedWords } from '@/domain/io';
import type { DayPack, Language, Level } from '@/domain/types';
import { bulkImportCards } from '@/storage/repositories';

export interface BulkImportDrawerProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  level: Level;
  existingDayPacks: DayPack[];
  existingCardCountsByPackId: Record<string, number>;
  wordsPerDayPack: number;
  onImported: () => Promise<void>;
}

type ImportMode = 'auto' | 'target';

const PREVIEW_LIMIT = 50;

function buildSampleTsv(languageCode: string): string {
  const header = 'word\treading\tpos\tmeaning\texample\texampleTrans';
  switch (languageCode.toUpperCase()) {
    case 'JP':
      return [
        header,
        '習慣\tしゅうかん\tนาม\tนิสัย, กิจวัตร\t毎日勉強する習慣をつける。\tสร้างนิสัยการเรียนทุกวัน',
        '目標\tもくひょう\tนาม\tเป้าหมาย\t今年の目標を決めた。\tตั้งเป้าหมายของปีนี้แล้ว',
        '継続\tけいぞく\tนาม/กริยา\tความต่อเนื่อง\t継続は力なり。\tความต่อเนื่องคือพลัง',
        '復習\tふくしゅう\tนาม/กริยา\tการทบทวน\t寝る前に単語を復習する。\tทบทวนคำศัพท์ก่อนนอน',
      ].join('\n');
    case 'KR':
      return [
        header,
        '습관\tseupgwan\tนาม\tนิสัย, กิจวัตร\t매일 공부하는 습관을 들였어요.\tสร้างนิสัยการเรียนทุกวันแล้ว',
        '목표\tmokpyo\tนาม\tเป้าหมาย\t올해 목표를 세웠어요.\tตั้งเป้าหมายปีนี้แล้ว',
        '복습\tbokseup\tนาม\tการทบทวน\t잠자기 전에 단어를 복습해요.\tทบทวนคำศัพท์ก่อนนอน',
        '집중\tjipjung\tนาม\tสมาธิ, การจดจ่อ\t조용한 곳에서 집중해요.\tมีสมาธิในที่เงียบๆ',
      ].join('\n');
    default:
      return [
        header,
        'habit\t/ˈhæb.ɪt/\tn.\tนิสัย, กิจวัตร\tReading ten words daily is a great habit.\tการอ่านคำศัพท์วันละสิบคำเป็นนิสัยที่ดีมาก',
        'consistent\t/kənˈsɪs.tənt/\tadj.\tสม่ำเสมอ\tConsistent practice beats cramming.\tการฝึกอย่างสม่ำเสมอดีกว่าการอัดจำทีเดียว',
        'retain\t/rɪˈteɪn/\tv.\tจดจำไว้ได้\tActive recall helps you retain vocabulary.\tการฝึกนึกคำช่วยให้อยู่ในความจำได้นานขึ้น',
        'milestone\t/ˈmaɪl.stoʊn/\tn.\tหมุดหมายสำคัญ\tFinishing Day 1 is your first milestone.\tการจบ Day 1 คือหมุดหมายแรกของคุณ',
      ].join('\n');
  }
}

interface BulkImportFormProps {
  language: Language;
  level: Level;
  existingDayPacks: DayPack[];
  existingCardCountsByPackId: Record<string, number>;
  wordsPerDayPack: number;
  onClose: () => void;
  onImported: () => Promise<void>;
}

function BulkImportForm({
  language,
  level,
  existingDayPacks,
  existingCardCountsByPackId,
  wordsPerDayPack,
  onClose,
  onImported,
}: BulkImportFormProps) {
  const sortedPacks = useMemo(
    () => [...existingDayPacks].sort((a, b) => a.dayNumber - b.dayNumber),
    [existingDayPacks],
  );

  const [rawText, setRawText] = useState('');
  const [importMode, setImportMode] = useState<ImportMode>('auto');
  const [selectedTargetPackId, setSelectedTargetPackId] = useState<string>(
    () => sortedPacks[sortedPacks.length - 1]?.id ?? '',
  );
  const [showErrors, setShowErrors] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<{
    cardCount: number;
    newPackCount: number;
    distributionLabel: string;
  } | null>(null);

  const effectiveTargetPackId = useMemo(() => {
    if (sortedPacks.length === 0) return '';
    if (sortedPacks.some((p) => p.id === selectedTargetPackId)) {
      return selectedTargetPackId;
    }
    return sortedPacks[sortedPacks.length - 1]?.id ?? '';
  }, [sortedPacks, selectedTargetPackId]);

  const effectiveMode: ImportMode =
    importMode === 'target' && effectiveTargetPackId ? 'target' : 'auto';

  const parsed = useMemo(() => parseDelimitedWords(rawText), [rawText]);

  const plan = useMemo(
    () =>
      planDayPackAssignments({
        languageId: language.id,
        levelId: level.id,
        existingPacks: sortedPacks,
        existingCardCountsByPackId,
        newWordCount: parsed.rows.length,
        wordsPerDayPack,
        targetDayPackId: effectiveMode === 'target' ? effectiveTargetPackId : undefined,
        nowMs: 0,
      }),
    [
      language.id,
      level.id,
      sortedPacks,
      existingCardCountsByPackId,
      parsed.rows.length,
      wordsPerDayPack,
      effectiveMode,
      effectiveTargetPackId,
    ],
  );

  const packLookup = useMemo(() => {
    const map = new Map<string, { dayNumber: number; isNew: boolean; existingCount: number }>();
    for (const pack of sortedPacks) {
      map.set(pack.id, {
        dayNumber: pack.dayNumber,
        isNew: false,
        existingCount: existingCardCountsByPackId[pack.id] ?? 0,
      });
    }
    for (const pack of plan.newPacksToCreate) {
      map.set(pack.id, {
        dayNumber: pack.dayNumber,
        isNew: true,
        existingCount: 0,
      });
    }
    return map;
  }, [sortedPacks, existingCardCountsByPackId, plan.newPacksToCreate]);

  const distribution = useMemo(() => {
    const order: string[] = [];
    const counts = new Map<string, number>();

    for (const packId of plan.assignedDayPackIds) {
      if (!counts.has(packId)) {
        order.push(packId);
      }
      counts.set(packId, (counts.get(packId) ?? 0) + 1);
    }

    return order.map((packId) => {
      const info = packLookup.get(packId);
      const added = counts.get(packId) ?? 0;
      return {
        packId,
        dayNumber: info?.dayNumber ?? 0,
        isNew: info?.isNew ?? false,
        existingCount: info?.existingCount ?? 0,
        added,
      };
    });
  }, [plan.assignedDayPackIds, packLookup]);

  const distributionSummaryText = useMemo(
    () => distribution.map((d) => String(d.added)).join(' / '),
    [distribution],
  );

  const previewRows = useMemo(() => parsed.rows.slice(0, PREVIEW_LIMIT), [parsed.rows]);

  async function handleImport() {
    if (parsed.rows.length === 0) {
      setSubmitError('ไม่พบแถวคำศัพท์ที่พร้อมนำเข้า กรุณาวางข้อมูลอย่างน้อย 1 แถว');
      return;
    }

    setSubmitError(null);
    setIsImporting(true);
    const currentDistribution = distributionSummaryText;

    try {
      const result = await bulkImportCards({
        languageId: language.id,
        levelId: level.id,
        rows: parsed.rows,
        wordsPerDayPack,
        targetDayPackId: effectiveMode === 'target' ? effectiveTargetPackId : undefined,
      });

      await onImported();

      setImportSummary({
        cardCount: result.createdCards.length,
        newPackCount: result.createdPacks.length,
        distributionLabel: currentDistribution,
      });
      setRawText('');
    } catch {
      setSubmitError('เกิดข้อผิดพลาดระหว่างนำเข้าคำศัพท์ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {importSummary && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border px-3.5 py-3 text-xs"
          style={{
            color: 'var(--status-good-fg)',
            backgroundColor: 'var(--status-good-bg)',
            borderColor: 'var(--status-good-border)',
          }}
        >
          <div className="flex items-start gap-2">
            <IconCheckCircle size={16} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-medium tabular-nums">
                นำเข้าสำเร็จ {importSummary.cardCount} คำ ลงระดับ {level.label}
                {importSummary.newPackCount > 0
                  ? ` · สร้าง Day Pack ใหม่ ${importSummary.newPackCount} ชุด`
                  : ''}
              </p>
              {importSummary.distributionLabel && (
                <p className="mt-0.5 opacity-90 tabular-nums">
                  สัดส่วนการแบ่งชุด: {importSummary.distributionLabel}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[var(--radius-sm)] border px-3 py-1.5 text-xs font-medium"
            style={{
              borderColor: 'var(--status-good-border)',
              backgroundColor: 'var(--bg-surface)',
              color: 'var(--ink-primary)',
            }}
          >
            ปิดหน้าต่าง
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

      {/* Format Hint + Helper Buttons */}
      <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-2.5 text-xs text-[var(--ink-secondary)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium text-[var(--ink-primary)]">
            รองรับ TSV (คั่นด้วย Tab) และ CSV (คั่นด้วยจุลภาค)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setRawText(buildSampleTsv(language.code));
                setImportSummary(null);
                setSubmitError(null);
              }}
              className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
            >
              วางตัวอย่าง
            </button>
            {rawText.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setRawText('');
                  setSubmitError(null);
                }}
                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
              >
                <IconRefresh size={12} />
                <span>ล้าง</span>
              </button>
            )}
          </div>
        </div>
        <p className="mt-1.5 break-all font-mono text-xs text-[var(--ink-hint)]">
          word{'<TAB>'}reading{'<TAB>'}pos{'<TAB>'}meaning{'<TAB>'}example{'<TAB>'}exampleTrans
        </p>
        <p className="mt-1 text-xs text-[var(--ink-hint)]">
          หรือแบบย่อ 2 คอลัมน์: <span className="font-mono">word{'<TAB>'}meaning</span> (ข้ามบรรทัดหัวตารางอัตโนมัติ)
        </p>
      </div>

      {/* Monospace Textarea */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="bulk-import-input" className="text-xs font-medium text-[var(--ink-secondary)]">
          วางรายการคำศัพท์จาก Excel / Google Sheets / แชท AI
        </label>
        <textarea
          id="bulk-import-input"
          rows={7}
          value={rawText}
          onChange={(e) => {
            setRawText(e.target.value);
            if (submitError) setSubmitError(null);
            if (importSummary) setImportSummary(null);
          }}
          spellCheck={false}
          placeholder={`word\treading\tpos\tmeaning\texample\texampleTrans`}
          className="w-full resize-y rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-xs leading-relaxed text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)]"
        />
      </div>

      {/* Day Pack Assignment Mode */}
      <fieldset className="flex flex-col gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
        <legend className="px-1 text-xs font-medium text-[var(--ink-secondary)]">
          การจัดลงชุดรายวัน (Day Pack)
        </legend>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[var(--ink-primary)]">
          <input
            type="radio"
            name="bulk-import-mode"
            value="auto"
            checked={effectiveMode === 'auto'}
            onChange={() => setImportMode('auto')}
            className="mt-0.5"
          />
          <div>
            <span className="font-medium tabular-nums">
              แบ่งลง Day Packs อัตโนมัติ ({wordsPerDayPack} คำ/ชุด)
            </span>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              เติม Day ล่าสุดให้ครบ {wordsPerDayPack} คำก่อน แล้วสร้าง Day ใหม่ต่อท้ายโดยไม่ซ้ำคำ
            </p>
          </div>
        </label>

        <div className="flex flex-col gap-2">
          <label
            className={`flex items-start gap-2.5 text-xs ${
              sortedPacks.length === 0
                ? 'cursor-not-allowed text-[var(--ink-hint)]'
                : 'cursor-pointer text-[var(--ink-primary)]'
            }`}
          >
            <input
              type="radio"
              name="bulk-import-mode"
              value="target"
              checked={effectiveMode === 'target'}
              disabled={sortedPacks.length === 0}
              onChange={() => setImportMode('target')}
              className="mt-0.5"
            />
            <div>
              <span className="font-medium">ใส่ลง Day Pack ที่กำหนด</span>
              {sortedPacks.length === 0 && (
                <p className="mt-0.5 text-xs text-[var(--ink-hint)]">
                  ยังไม่มี Day Pack ในระดับนี้ ระบบจะสร้าง Day 1 ให้อัตโนมัติ
                </p>
              )}
            </div>
          </label>

          {effectiveMode === 'target' && sortedPacks.length > 0 && (
            <div className="pl-6">
              <label className="sr-only" htmlFor="bulk-target-pack">
                เลือก Day Pack เป้าหมาย
              </label>
              <select
                id="bulk-target-pack"
                value={effectiveTargetPackId}
                onChange={(e) => setSelectedTargetPackId(e.target.value)}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
              >
                {sortedPacks.map((pack) => (
                  <option key={pack.id} value={pack.id}>
                    Day {pack.dayNumber}
                    {pack.title ? ` — ${pack.title}` : ''} (มีอยู่{' '}
                    {existingCardCountsByPackId[pack.id] ?? 0} คำ)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </fieldset>

      {/* Live Split & Validation Summary */}
      {(parsed.rows.length > 0 || parsed.errors.length > 0) && (
        <div className="flex flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs tabular-nums">
            <span className="font-medium text-[var(--ink-primary)]">
              พร้อมนำเข้า: <strong style={{ color: 'var(--status-good-fg)' }}>{parsed.rows.length}</strong> คำ
            </span>
            {parsed.errors.length > 0 && (
              <span className="font-medium" style={{ color: 'var(--status-again-fg)' }}>
                ข้ามแถวผิดพลาด: {parsed.errors.length} แถว
              </span>
            )}
            {effectiveMode === 'auto' && parsed.rows.length > 0 && (
              <span className="text-[var(--ink-secondary)]">
                สร้าง Day ใหม่: <strong className="text-[var(--ink-primary)]">{plan.newPacksToCreate.length}</strong> ชุด
              </span>
            )}
            {distribution.length > 0 && (
              <span className="text-[var(--ink-secondary)]">
                การกระจายคำ: <strong className="text-[var(--ink-primary)]">{distributionSummaryText}</strong>
              </span>
            )}
          </div>

          {distribution.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {distribution.map((item) => (
                <span
                  key={item.packId}
                  className="inline-flex items-center gap-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--ink-primary)] tabular-nums"
                >
                  <span className="font-medium">Day {item.dayNumber}</span>
                  <span className="text-[var(--ink-secondary)]">
                    +{item.added}
                    {!item.isNew ? ` (รวม ${item.existingCount + item.added})` : ''}
                  </span>
                  {item.isNew && (
                    <span
                      className="rounded px-1 text-xs font-medium"
                      style={{
                        color: 'var(--accent-primary)',
                        backgroundColor: 'var(--accent-soft)',
                      }}
                    >
                      ใหม่
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Row Errors */}
      {parsed.errors.length > 0 && (
        <div
          className="rounded-[var(--radius-sm)] border p-3 text-xs"
          style={{
            color: 'var(--status-again-fg)',
            backgroundColor: 'var(--status-again-bg)',
            borderColor: 'var(--status-again-border)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 font-medium tabular-nums">
              <IconAlertCircle size={15} className="shrink-0" />
              <span>พบแถวที่ไม่สมบูรณ์ {parsed.errors.length} แถว (จะถูกข้ามเมื่อนำเข้า)</span>
            </div>
            <button
              type="button"
              onClick={() => setShowErrors((prev) => !prev)}
              className="rounded px-2 py-0.5 text-xs font-medium underline underline-offset-2"
            >
              {showErrors ? 'ซ่อนรายละเอียด' : 'ดูรายละเอียด'}
            </button>
          </div>

          {showErrors && (
            <ul className="mt-2 max-h-40 space-y-1.5 overflow-y-auto border-t pt-2" style={{ borderColor: 'var(--status-again-border)' }}>
              {parsed.errors.map((err) => (
                <li key={`${err.line}-${err.raw}`} className="flex flex-col gap-0.5">
                  <span className="font-medium tabular-nums">
                    บรรทัดที่ {err.line}: {err.reason}
                  </span>
                  <code className="truncate font-mono text-xs opacity-85">{err.raw}</code>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Live Preview Table (First 50 Rows) */}
      {previewRows.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
            <span className="font-medium text-[var(--ink-primary)]">ตัวอย่างข้อมูลที่จะนำเข้า</span>
            <span className="tabular-nums">
              {parsed.rows.length > PREVIEW_LIMIT
                ? `แสดง ${PREVIEW_LIMIT} แถวแรกจากทั้งหมด ${parsed.rows.length} แถว`
                : `ทั้งหมด ${parsed.rows.length} แถว`}
            </span>
          </div>

          <div className="max-h-64 overflow-auto rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full min-w-[440px] border-collapse text-left text-xs">
              <thead className="sticky top-0 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-secondary)]">
                <tr>
                  <th scope="col" className="w-10 px-2.5 py-2 font-medium">
                    #
                  </th>
                  <th scope="col" className="px-2.5 py-2 font-medium">
                    คำศัพท์
                  </th>
                  <th scope="col" className="px-2.5 py-2 font-medium">
                    คำอ่าน
                  </th>
                  <th scope="col" className="px-2.5 py-2 font-medium">
                    ความหมาย
                  </th>
                  <th scope="col" className="w-20 px-2.5 py-2 font-medium">
                    ชุด
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {previewRows.map((row, idx) => {
                  const assignedPackId = plan.assignedDayPackIds[idx];
                  const dayNum = assignedPackId ? packLookup.get(assignedPackId)?.dayNumber : undefined;
                  return (
                    <tr key={`${idx}-${row.word}`}>
                      <td className="px-2.5 py-2 text-[var(--ink-hint)] tabular-nums">{idx + 1}</td>
                      <td className="px-2.5 py-2 font-medium text-[var(--ink-primary)]">
                        {row.word}
                      </td>
                      <td className="px-2.5 py-2 text-[var(--ink-secondary)]">
                        {row.reading || '—'}
                      </td>
                      <td className="px-2.5 py-2 text-[var(--ink-primary)]">
                        <span>{row.meaning}</span>
                        {row.pos && (
                          <span className="ml-1.5 text-[var(--ink-hint)]">({row.pos})</span>
                        )}
                      </td>
                      <td className="px-2.5 py-2 text-[var(--ink-secondary)] tabular-nums">
                        {dayNum !== undefined ? `Day ${dayNum}` : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-hairline)] pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={isImporting}
          className="tactile-press rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] disabled:opacity-50"
        >
          ปิด
        </button>

        <button
          type="button"
          onClick={() => void handleImport()}
          disabled={isImporting || parsed.rows.length === 0}
          className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-4 py-2 text-xs font-medium tabular-nums disabled:opacity-50"
          style={{
            backgroundColor: 'var(--btn-primary-bg)',
            color: 'var(--btn-primary-fg)',
          }}
        >
          <IconUpload size={14} />
          <span>
            {isImporting
              ? 'กำลังนำเข้า...'
              : `ยืนยันนำเข้า ${parsed.rows.length} คำ`}
          </span>
        </button>
      </div>
    </div>
  );
}

export function BulkImportDrawer({
  open,
  onClose,
  language,
  level,
  existingDayPacks,
  existingCardCountsByPackId,
  wordsPerDayPack,
  onImported,
}: BulkImportDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="นำเข้าคำศัพท์จำนวนมาก (TSV / CSV)"
      subtitle={`${language.name} (${language.code}) · ${level.label} — ${level.subtitle}`}
      widthClassName="w-full max-w-2xl"
    >
      {open && (
        <BulkImportForm
          key={`${language.id}-${level.id}`}
          language={language}
          level={level}
          existingDayPacks={existingDayPacks}
          existingCardCountsByPackId={existingCardCountsByPackId}
          wordsPerDayPack={wordsPerDayPack}
          onClose={onClose}
          onImported={onImported}
        />
      )}
    </Drawer>
  );
}
