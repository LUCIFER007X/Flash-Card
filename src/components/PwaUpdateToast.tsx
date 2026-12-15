import { useEffect, useRef } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { IconRefresh, IconX } from './Icons';

const CHECK_INTERVAL_MS = 30 * 60 * 1000;

export function PwaUpdateToast() {
  const regRef = useRef<ServiceWorkerRegistration | null>(null);
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        regRef.current = registration;
      }
    },
  });

  useEffect(() => {
    const checkForUpdate = () => {
      if (navigator.onLine) {
        void regRef.current?.update();
      }
    };
    const handleVisibility = () => {
      if (!document.hidden) checkForUpdate();
    };
    const interval = window.setInterval(checkForUpdate, CHECK_INTERVAL_MS);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  if (!needRefresh) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="view-enter fixed right-4 bottom-4 left-4 z-50 mx-auto max-w-sm sm:left-auto sm:mx-0"
    >
      <div className="liquid-glass-card flex items-center justify-between gap-3 rounded-[var(--radius-md)] px-4 py-3">
        <div className="min-w-0">
          <p className="m-0 text-xs font-semibold text-[var(--ink-primary)]">
            มีเวอร์ชันใหม่พร้อมใช้งาน
          </p>
          <p className="mt-0.5 mb-0 text-xs text-[var(--ink-secondary)]">
            กดอัปเดตเพื่อรับฟีเจอร์และแก้บัคล่าสุด
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void updateServiceWorker(true)}
            className="tactile-press inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--btn-primary-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-hover)]"
          >
            <IconRefresh size={13} />
            <span>อัปเดต</span>
          </button>
          <button
            type="button"
            onClick={() => setNeedRefresh(false)}
            aria-label="ปิดการแจ้งเตือนอัปเดต"
            className="tactile-press inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] text-[var(--ink-hint)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]"
          >
            <IconX size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
