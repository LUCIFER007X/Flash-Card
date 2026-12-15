import { useState, type FormEvent } from 'react';
import { AmbientShaderCanvas } from '@/components/AmbientShaderCanvas';
import {
  IconAlertCircle,
  IconEye,
  IconEyeOff,
  IconLayers,
  IconMoon,
  IconSun,
} from '@/components/Icons';
import type { ThemeName } from '@/domain/types';
import type { AuthResult } from '@/hooks/useAuth';
import { useSlidingIndicator } from '@/hooks/useSlidingIndicator';

export interface AuthScreenProps {
  theme: ThemeName;
  shaderEnabled: boolean;
  onToggleTheme: (originEl?: HTMLElement | null) => void;
  onSignIn: (email: string, password: string) => Promise<AuthResult>;
  onSignUp: (email: string, password: string) => Promise<AuthResult>;
}

type AuthMode = 'signin' | 'signup';

export function AuthScreen({
  theme,
  shaderEnabled,
  onToggleTheme,
  onSignIn,
  onSignUp,
}: AuthScreenProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { setContainer: setModeContainer, indicatorStyle: modeIndicatorStyle } =
    useSlidingIndicator<AuthMode>(mode);

  const isDark = theme === 'mono-dark';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('กรุณากรอกอีเมลให้ถูกต้อง');
      return;
    }
    if (password.length < 6) {
      setError('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (mode === 'signup' && password !== confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const result =
        mode === 'signin'
          ? await onSignIn(trimmedEmail, password)
          : await onSignUp(trimmedEmail, password);
      if (!result.ok) {
        setError(result.error ?? 'ดำเนินการไม่สำเร็จ กรุณาลองใหม่');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-8 text-[var(--ink-primary)]">
      <AmbientShaderCanvas theme={theme} enabled={shaderEnabled} />

      <div className="fixed top-4 right-4 z-20">
        <button
          type="button"
          onClick={(e) => onToggleTheme(e.currentTarget)}
          aria-label={isDark ? 'สลับเป็นโหมดสว่าง' : 'สลับเป็นโหมดมืด'}
          className="liquid-glass-pill tactile-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[var(--ink-primary)]"
        >
          {isDark ? <IconSun size={15} /> : <IconMoon size={15} />}
          <span>{isDark ? 'โหมดสว่าง' : 'โหมดมืด'}</span>
        </button>
      </div>

      <main className="relative z-10 w-full max-w-[400px]">
        <div className="liquid-glass-card view-level-enter rounded-[var(--radius-lg)] p-6 sm:p-7">
          {/* Brand Header */}
          <div className="flex flex-col items-center text-center">
            <span
              className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-[var(--btn-primary-fg)]"
              style={{ boxShadow: '0 4px 14px rgba(0, 122, 255, 0.25)' }}
            >
              <IconLayers size={20} />
            </span>
            <h1 className="mt-3 text-xl font-bold tracking-tight text-[var(--ink-primary)]">
              Flash-Card Studio
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              ซิงก์ความก้าวหน้า FSRS, ปักหมุด และโน้ตช่วยจำข้ามเครื่องอัตโนมัติ
            </p>
          </div>

          {/* Segmented Mode Switcher */}
          <div
            ref={setModeContainer}
            role="tablist"
            aria-label="เลือกรูปแบบการเข้าใช้งาน"
            className="relative mt-5 grid grid-cols-2 rounded-[12px] bg-[var(--bg-seg)] p-[3px]"
          >
            <span
              aria-hidden="true"
              className="tab-indicator"
              style={modeIndicatorStyle}
            />
            {(
              [
                { id: 'signin', label: 'เข้าสู่ระบบ' },
                { id: 'signup', label: 'สมัครสมาชิก' },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  data-tab-key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(tab.id);
                    setError(null);
                  }}
                  className={`relative z-10 cursor-pointer rounded-[var(--radius-sm)] py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-[var(--ink-primary)]'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-5 space-y-3.5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[var(--radius-sm)] border px-3 py-2.5 text-xs leading-relaxed"
                style={{
                  color: 'var(--status-again-fg)',
                  backgroundColor: 'var(--status-again-bg)',
                  borderColor: 'var(--status-again-border)',
                }}
              >
                <IconAlertCircle size={15} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="auth-email"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                อีเมล
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="name@example.com"
                className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)] focus:border-[var(--accent-primary)] focus:outline-none"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="auth-password"
                className="block text-xs font-medium text-[var(--ink-secondary)]"
              >
                รหัสผ่าน
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2.5 pr-10 pl-3.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)] focus:border-[var(--accent-primary)] focus:outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                  className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-[var(--ink-hint)] hover:text-[var(--ink-primary)]"
                >
                  {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="auth-confirm-password"
                  className="block text-xs font-medium text-[var(--ink-secondary)]"
                >
                  ยืนยันรหัสผ่าน
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                  className="w-full rounded-[var(--radius-sm)] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-hint)] focus:border-[var(--accent-primary)] focus:outline-none"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="tactile-press mt-1 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-4 py-2.5 text-sm font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)] disabled:opacity-55"
            >
              {submitting
                ? 'กำลังดำเนินการ...'
                : mode === 'signin'
                  ? 'เข้าสู่ระบบ'
                  : 'สร้างบัญชีและเริ่มใช้งาน'}
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-[var(--ink-hint)]">
            {mode === 'signin'
              ? 'ใช้งานออฟไลน์ได้เต็มรูปแบบหลังเข้าสู่ระบบ'
              : 'สมัครเสร็จใช้งานได้ทันที ไม่ต้องยืนยันอีเมล'}
          </p>
        </div>
      </main>
    </div>
  );
}
