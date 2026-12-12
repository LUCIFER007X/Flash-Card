import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { IconX } from './Icons';

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  widthClassName?: string;
  children: ReactNode;
}

const EXIT_DURATION_MS = 185;
// Ref-count body scroll lock so back-to-back drawer transitions never leave body stuck hidden.
let openDrawerCount = 0;
let savedBodyOverflow = '';

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  widthClassName = 'w-full max-w-[440px]',
  children,
}: DrawerProps) {
  const titleId = useId();
  const subtitleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  // Track rendered presence so closing plays the 180ms ease-in exit animation cleanly
  const [rendered, setRendered] = useState(open);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (open) {
      const frame = window.requestAnimationFrame(() => setRendered(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const timer = window.setTimeout(() => setRendered(false), EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const previousActive =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    if (openDrawerCount === 0) {
      savedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    openDrawerCount += 1;

    const focusTimer = window.setTimeout(() => {
      const focusTarget = closeButtonRef.current ?? panelRef.current;
      focusTarget?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      openDrawerCount = Math.max(0, openDrawerCount - 1);
      if (openDrawerCount === 0) {
        document.body.style.overflow = savedBodyOverflow;
      }
      previousActive?.focus();
    };
  }, [open]);

  if ((!open && !rendered) || typeof document === 'undefined') {
    return null;
  }

  const isExiting = !open && rendered;

  return createPortal(
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className={`fixed inset-0 bg-black/32 backdrop-blur-[10px] ${
          isExiting ? 'drawer-backdrop-exit' : 'drawer-backdrop-enter'
        }`}
        aria-hidden="true"
        onClick={onClose}
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        tabIndex={-1}
        className={`liquid-glass-card relative z-10 flex h-full flex-col border-0 border-l border-l-[var(--glass-border)] text-[var(--ink-primary)] sm:rounded-l-[22px] ${
          isExiting ? 'drawer-panel-exit' : 'drawer-panel-enter'
        } ${widthClassName}`.trim()}
        style={{
          boxShadow:
            '-18px 0 52px rgba(0, 0, 0, 0.22), inset 1px 0 0 rgba(255, 255, 255, 0.22)',
        }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2
              id={titleId}
              className="truncate text-lg font-bold tracking-tight text-[var(--ink-primary)]"
            >
              {title}
            </h2>
            {subtitle ? (
              <p
                id={subtitleId}
                className="mt-0.5 text-xs text-[var(--ink-secondary)]"
              >
                {subtitle}
              </p>
            ) : null}
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่าง"
            className="tactile-press inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-seg)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <IconX size={16} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}
