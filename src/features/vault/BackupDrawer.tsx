import { useRef, useState } from 'react';
import { Drawer } from '@/components/Drawer';
import {
  IconAlertCircle,
  IconCheckCircle,
  IconDatabase,
  IconDownload,
  IconUpload,
  IconX,
} from '@/components/Icons';
import {
  exportCardsToTsv,
  parseAndValidateBackupJson,
  serializeBackupJson,
} from '@/domain/io';
import type { BackupPayload, Card, Level } from '@/domain/types';
import { exportFullBackup, restoreBackup } from '@/storage/repositories';

export interface BackupDrawerProps {
  open: boolean;
  onClose: () => void;
  currentLevel: Level;
  currentLevelCards: Card[];
  lastBackupAt?: number;
  onRestored: () => Promise<void>;
  onExported: () => Promise<void>;
}

type RestoreMode = 'replace' | 'merge';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function formatDateSlug(timestampMs: number): string {
  const date = new Date(timestampMs);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateTime(timestampMs: number): string {
  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toISOString().slice(0, 16).replace('T', ' ');
  }
}

function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

interface BackupDrawerBodyProps {
  currentLevel: Level;
  currentLevelCards: Card[];
  lastBackupAt?: number;
  onRestored: () => Promise<void>;
  onExported: () => Promise<void>;
}

function BackupDrawerBody({
  currentLevel,
  currentLevelCards,
  lastBackupAt,
  onRestored,
  onExported,
}: BackupDrawerBodyProps) {
  const [openedAt] = useState(() => Date.now());
  const [isExportingJson, setIsExportingJson] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);

  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [validatedPayload, setValidatedPayload] = useState<BackupPayload | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [restoreMode, setRestoreMode] = useState<RestoreMode>('replace');
  const [isRestoring, setIsRestoring] = useState(false);
  const [restoreSuccess, setRestoreSuccess] = useState<string | null>(null);

  const [tsvNotice, setTsvNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const daysSinceBackup =
    lastBackupAt !== undefined
      ? Math.max(0, Math.floor((openedAt - lastBackupAt) / (24 * 60 * 60 * 1000)))
      : null;
  const needsBackupWarning =
    lastBackupAt === undefined || openedAt - lastBackupAt > SEVEN_DAYS_MS;

  async function handleExportFullBackup() {
    setExportError(null);
    setExportNotice(null);
    setIsExportingJson(true);

    try {
      const nowMs = Date.now();
      const payload = await exportFullBackup(undefined, nowMs);
      const jsonText = serializeBackupJson(payload);
      const filename = `flashcard-backup-${formatDateSlug(nowMs)}.json`;
      triggerFileDownload(jsonText, filename, 'application/json;charset=utf-8');
      await onExported();
      const grammarCount = payload.data.grammarPoints?.length ?? 0;
      const grammarSuffix = grammarCount > 0 ? `, ${grammarCount} ไวยากรณ์` : '';
      setExportNotice(
        `ดาวน์โหลด ${filename} เรียบร้อย (${payload.data.cards.length} คำศัพท์${grammarSuffix}, ${payload.data.reviewLogs.length} ประวัติทบทวน)`,
      );
    } catch {
      setExportError('ไม่สามารถส่งออกไฟล์สำรองข้อมูลได้ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsExportingJson(false);
    }
  }

  async function handleFileSelected(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setRestoreSuccess(null);

    if (!file) {
      return;
    }

    setSelectedFileName(file.name);
    setValidationError(null);
    setValidatedPayload(null);

    try {
      const text = await file.text();
      const result = parseAndValidateBackupJson(text);
      if (!result.ok) {
        setValidationError(result.error);
        return;
      }
      setValidatedPayload(result.payload);
    } catch {
      setValidationError('ไม่สามารถอ่านไฟล์ที่เลือกได้ กรุณาตรวจสอบสิทธิ์หรือความสมบูรณ์ของไฟล์');
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  function handleClearSelectedFile() {
    setSelectedFileName(null);
    setValidatedPayload(null);
    setValidationError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  async function handleConfirmRestore() {
    if (!validatedPayload) return;

    if (
      restoreMode === 'replace' &&
      (validatedPayload.data.languages.length === 0 ||
        validatedPayload.data.levels.length === 0)
    ) {
      setValidationError(
        'ไฟล์สำรองนี้ไม่มีข้อมูลภาษาหรือระดับภาษา จึงไม่สามารถใช้โหมดแทนที่ทั้งหมดได้ (เลือกโหมดผสานข้อมูลแทน)',
      );
      return;
    }

    setValidationError(null);
    setRestoreSuccess(null);
    setIsRestoring(true);

    try {
      await restoreBackup(validatedPayload, restoreMode);
      await onRestored();

      const { cards, languages, dayPacks, grammarPoints } = validatedPayload.data;
      const modeLabel = restoreMode === 'replace' ? 'แทนที่ข้อมูลทั้งหมด' : 'ผสานข้อมูล';
      const grammarSuffix =
        grammarPoints && grammarPoints.length > 0
          ? `, ${grammarPoints.length} ไวยากรณ์`
          : '';
      setRestoreSuccess(
        `กู้คืนข้อมูลสำเร็จ (${modeLabel}): ${languages.length} ภาษา, ${dayPacks.length} ชุดรายวัน, ${cards.length} คำศัพท์${grammarSuffix}`,
      );
      setValidatedPayload(null);
      setSelectedFileName(null);
    } catch {
      setValidationError('กู้คืนข้อมูลไม่สำเร็จ กรุณาตรวจสอบไฟล์สำรองแล้วลองใหม่');
    } finally {
      setIsRestoring(false);
    }
  }

  function handleExportLevelTsv() {
    if (currentLevelCards.length === 0) return;
    const tsvText = exportCardsToTsv(currentLevelCards);
    const safeLevel = currentLevel.code.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const filename = `flashcard-${safeLevel || currentLevel.id}-${formatDateSlug(Date.now())}.tsv`;
    triggerFileDownload(tsvText, filename, 'text/tab-separated-values;charset=utf-8');
    setTsvNotice(`ส่งออก ${currentLevelCards.length} คำ เป็นไฟล์ ${filename} เรียบร้อย`);
  }

  return (
    <div className="flex flex-col divide-y divide-[var(--border-hairline)]">
      {/* Section 1: Full Backup (.json) */}
      <section className="flex flex-col gap-3 pb-5" aria-labelledby="backup-section-export">
        <div className="flex items-start gap-2.5">
          <IconDatabase size={18} className="mt-0.5 shrink-0 text-[var(--ink-secondary)]" />
          <div className="min-w-0 flex-1">
            <h3 id="backup-section-export" className="text-sm font-semibold text-[var(--ink-primary)]">
              1. สำรองข้อมูลทั้งหมด (.json)
            </h3>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              บันทึกทุกภาษา ระดับ ชุดรายวัน คำศัพท์ ไวยากรณ์ สถานะ FSRS ประวัติทบทวน และการตั้งค่า เพื่อย้ายเครื่องหรือเก็บสำรองฟรี 0 บาท
            </p>
          </div>
        </div>

        {/* Last Backup Status Banner */}
        {needsBackupWarning ? (
          <div
            className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs"
            style={{
              color: 'var(--status-hard-fg)',
              backgroundColor: 'var(--status-hard-bg)',
              borderColor: 'var(--status-hard-border)',
            }}
          >
            <IconAlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>
              {lastBackupAt === undefined
                ? 'ยังไม่เคยสำรองข้อมูล — แนะนำให้ส่งออกไฟล์ .json เก็บไว้เพื่อป้องกันข้อมูลสูญหายหากล้างข้อมูลเบราว์เซอร์'
                : `สำรองข้อมูลล่าสุดเมื่อ ${formatDateTime(lastBackupAt)} (ผ่านมาแล้ว ${daysSinceBackup} วัน) — แนะนำให้สำรองข้อมูลใหม่`}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3 py-2 text-xs text-[var(--ink-secondary)]">
            <span>สำรองข้อมูลล่าสุด</span>
            <span className="font-medium text-[var(--ink-primary)] tabular-nums">
              {formatDateTime(lastBackupAt)}
            </span>
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={() => void handleExportFullBackup()}
            disabled={isExportingJson}
            className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] px-4 py-2 text-xs font-medium disabled:opacity-50"
            style={{
              backgroundColor: 'var(--btn-primary-bg)',
              color: 'var(--btn-primary-fg)',
            }}
          >
            <IconDownload size={15} />
            <span>{isExportingJson ? 'กำลังสร้างไฟล์สำรอง...' : 'ดาวน์โหลดไฟล์สำรอง (.json)'}</span>
          </button>
        </div>

        {exportNotice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs tabular-nums"
            style={{
              color: 'var(--status-good-fg)',
              backgroundColor: 'var(--status-good-bg)',
              borderColor: 'var(--status-good-border)',
            }}
          >
            <IconCheckCircle size={15} className="mt-0.5 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {exportError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs"
            style={{
              color: 'var(--status-again-fg)',
              backgroundColor: 'var(--status-again-bg)',
              borderColor: 'var(--status-again-border)',
            }}
          >
            <IconAlertCircle size={15} className="mt-0.5 shrink-0" />
            <span>{exportError}</span>
          </div>
        )}
      </section>

      {/* Section 2: Restore from (.json) */}
      <section className="flex flex-col gap-3 py-5" aria-labelledby="backup-section-restore">
        <div className="flex items-start gap-2.5">
          <IconUpload size={18} className="mt-0.5 shrink-0 text-[var(--ink-secondary)]" />
          <div className="min-w-0 flex-1">
            <h3 id="backup-section-restore" className="text-sm font-semibold text-[var(--ink-primary)]">
              2. กู้คืนข้อมูลจากไฟล์สำรอง (.json)
            </h3>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              เลือกไฟล์ <span className="font-mono">.json</span> ที่ส่งออกจากแอปนี้ ระบบจะตรวจสอบความถูกต้องก่อนกู้คืน
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            id="backup-restore-file"
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleFileSelected(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)]"
          >
            <IconUpload size={14} />
            <span>เลือกไฟล์ .json</span>
          </button>

          {selectedFileName && (
            <div className="inline-flex min-w-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]">
              <span className="max-w-[200px] truncate font-mono">{selectedFileName}</span>
              <button
                type="button"
                onClick={handleClearSelectedFile}
                aria-label="ยกเลิกไฟล์ที่เลือก"
                className="rounded p-0.5 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              >
                <IconX size={13} />
              </button>
            </div>
          )}
        </div>

        {validationError && (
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
            <div>
              <p className="font-medium">ไฟล์สำรองไม่ถูกต้องหรือเสียหาย</p>
              <p className="mt-0.5">{validationError}</p>
            </div>
          </div>
        )}

        {validatedPayload && (
          <div className="flex flex-col gap-3 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] pb-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--status-good-fg)' }}>
                <IconCheckCircle size={15} />
                <span>ตรวจสอบไฟล์ผ่านแล้ว</span>
              </span>
              <span className="text-[var(--ink-secondary)] tabular-nums">
                ส่งออกเมื่อ {formatDateTime(validatedPayload.exportedAt)}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2">
                <dt className="text-[var(--ink-secondary)]">ภาษา</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                  {validatedPayload.data.languages.length}
                </dd>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2">
                <dt className="text-[var(--ink-secondary)]">ระดับ</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                  {validatedPayload.data.levels.length}
                </dd>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2">
                <dt className="text-[var(--ink-secondary)]">ชุดรายวัน</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                  {validatedPayload.data.dayPacks.length}
                </dd>
              </div>
              <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2">
                <dt className="text-[var(--ink-secondary)]">คำศัพท์</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                  {validatedPayload.data.cards.length}
                </dd>
              </div>
              {validatedPayload.data.grammarPoints !== undefined && (
                <div className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2">
                  <dt className="text-[var(--ink-secondary)]">ไวยากรณ์</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                    {validatedPayload.data.grammarPoints.length}
                  </dd>
                </div>
              )}
              <div
                className={`rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5 py-2 ${
                  validatedPayload.data.grammarPoints !== undefined
                    ? 'col-span-1'
                    : 'col-span-2 sm:col-span-2'
                }`}
              >
                <dt className="text-[var(--ink-secondary)]">ประวัติการทบทวน</dt>
                <dd className="mt-0.5 text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
                  {validatedPayload.data.reviewLogs.length}
                </dd>
              </div>
            </dl>

            <fieldset className="flex flex-col gap-2 pt-1">
              <legend className="text-xs font-medium text-[var(--ink-secondary)]">
                โหมดการกู้คืนข้อมูล
              </legend>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                <input
                  type="radio"
                  name="backup-restore-mode"
                  value="replace"
                  checked={restoreMode === 'replace'}
                  onChange={() => setRestoreMode('replace')}
                  className="mt-0.5"
                />
                <div>
                  <span className="font-medium text-[var(--ink-primary)]">
                    แทนที่ทั้งหมด (Replace)
                  </span>
                  <p className="mt-0.5 text-[var(--ink-secondary)]">
                    ล้างข้อมูลปัจจุบันในเครื่องทั้งหมดแล้วแทนที่ด้วยข้อมูลในไฟล์สำรอง
                  </p>
                </div>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs">
                <input
                  type="radio"
                  name="backup-restore-mode"
                  value="merge"
                  checked={restoreMode === 'merge'}
                  onChange={() => setRestoreMode('merge')}
                  className="mt-0.5"
                />
                <div>
                  <span className="font-medium text-[var(--ink-primary)]">
                    ผสานข้อมูล (Merge)
                  </span>
                  <p className="mt-0.5 text-[var(--ink-secondary)]">
                    เก็บข้อมูลเดิมที่ ID ไม่ซ้ำไว้ และอัปเดตรายการที่มี ID ตรงกับไฟล์สำรอง
                  </p>
                </div>
              </label>
            </fieldset>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClearSelectedFile}
                disabled={isRestoring}
                className="rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmRestore()}
                disabled={isRestoring}
                className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-4 py-1.5 text-xs font-semibold disabled:opacity-50"
                style={
                  restoreMode === 'replace'
                    ? {
                        backgroundColor: 'var(--status-again-bg)',
                        color: 'var(--status-again-fg)',
                        borderColor: 'var(--status-again-border)',
                      }
                    : {
                        backgroundColor: 'var(--btn-primary-bg)',
                        color: 'var(--btn-primary-fg)',
                        borderColor: 'var(--btn-primary-bg)',
                      }
                }
              >
                <IconUpload size={14} />
                <span>
                  {isRestoring
                    ? 'กำลังกู้คืน...'
                    : restoreMode === 'replace'
                      ? 'ยืนยันแทนที่ข้อมูลทั้งหมด'
                      : 'ยืนยันผสานข้อมูล'}
                </span>
              </button>
            </div>
          </div>
        )}

        {restoreSuccess && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs tabular-nums"
            style={{
              color: 'var(--status-good-fg)',
              backgroundColor: 'var(--status-good-bg)',
              borderColor: 'var(--status-good-border)',
            }}
          >
            <IconCheckCircle size={16} className="mt-0.5 shrink-0" />
            <span>{restoreSuccess}</span>
          </div>
        )}
      </section>

      {/* Section 3: Export Current Level as TSV */}
      <section className="flex flex-col gap-3 pt-5" aria-labelledby="backup-section-tsv">
        <div className="flex items-start gap-2.5">
          <IconDownload size={18} className="mt-0.5 shrink-0 text-[var(--ink-secondary)]" />
          <div className="min-w-0 flex-1">
            <h3 id="backup-section-tsv" className="text-sm font-semibold text-[var(--ink-primary)]">
              3. ส่งออกคำศัพท์ระดับนี้เป็น TSV
            </h3>
            <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
              ส่งออกคำศัพท์ในระดับ <strong className="text-[var(--ink-primary)]">{currentLevel.label}</strong> (
              <span className="tabular-nums">{currentLevelCards.length}</span> คำ) สำหรับเปิดใน Excel / Google Sheets หรือนำเข้าภายหลัง
            </p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={handleExportLevelTsv}
            disabled={currentLevelCards.length === 0}
            className="tactile-press inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-50"
          >
            <IconDownload size={14} />
            <span className="tabular-nums">
              ดาวน์โหลด {currentLevel.label} ({currentLevelCards.length} คำ) เป็น .tsv
            </span>
          </button>
        </div>

        {tsvNotice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-xs tabular-nums"
            style={{
              color: 'var(--status-good-fg)',
              backgroundColor: 'var(--status-good-bg)',
              borderColor: 'var(--status-good-border)',
            }}
          >
            <IconCheckCircle size={15} className="mt-0.5 shrink-0" />
            <span>{tsvNotice}</span>
          </div>
        )}
      </section>
    </div>
  );
}

export function BackupDrawer({
  open,
  onClose,
  currentLevel,
  currentLevelCards,
  lastBackupAt,
  onRestored,
  onExported,
}: BackupDrawerProps) {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="สำรองและส่งออกข้อมูล"
      subtitle="เก็บข้อมูลไว้ในเครื่องของคุณ 100% — ย้ายเครื่องหรือกู้คืนได้ทุกเมื่อ"
    >
      {open && (
        <BackupDrawerBody
          currentLevel={currentLevel}
          currentLevelCards={currentLevelCards}
          lastBackupAt={lastBackupAt}
          onRestored={onRestored}
          onExported={onExported}
        />
      )}
    </Drawer>
  );
}
