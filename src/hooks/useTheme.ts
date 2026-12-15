import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import type { ThemeName } from '../domain/types';

export interface UseThemeResult {
  theme: ThemeName;
  setTheme: (next: ThemeName) => void;
  toggleTheme: () => void;
}

const THEME_STORAGE_KEY = 'flashcard-theme';

const THEME_COLOR_MAP: Record<ThemeName, string> = {
  'kanso-light': '#F5F7FB',
  'mono-dark': '#05070D',
  'apple-warm': '#FAF4EB',
  'apple-emerald': '#F1F7F4',
};

function isValidTheme(value: string | null): value is ThemeName {
  return value !== null && Object.prototype.hasOwnProperty.call(THEME_COLOR_MAP, value);
}

function readCachedTheme(): ThemeName | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

function applyThemeToDocument(theme: ThemeName): void {
  if (typeof document === 'undefined') {
    return;
  }

  document.documentElement.dataset.theme = theme;

  const themeColor = THEME_COLOR_MAP[theme] ?? THEME_COLOR_MAP['kanso-light'];
  let metaThemeColor = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (!metaThemeColor) {
    metaThemeColor = document.createElement('meta');
    metaThemeColor.name = 'theme-color';
    document.head.appendChild(metaThemeColor);
  }
  metaThemeColor.content = themeColor;
}

export function runAnimatedThemeTransition(
  originEl: HTMLElement | null | undefined,
  applyTheme: () => void,
): void {
  if (
    typeof document === 'undefined' ||
    typeof window === 'undefined' ||
    !('startViewTransition' in document) ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  ) {
    applyTheme();
    return;
  }

  const rect = originEl?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const transition = (
    document as Document & {
      startViewTransition: (cb: () => void) => { ready: Promise<void> };
    }
  ).startViewTransition(() => {
    flushSync(() => {
      applyTheme();
    });
  });

  void transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 420,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        pseudoElement: '::view-transition-new(root)',
      },
    );
  });
}

export function useTheme(initialTheme?: ThemeName): UseThemeResult {
  const [theme, setThemeState] = useState<ThemeName>(
    () => readCachedTheme() ?? initialTheme ?? 'kanso-light',
  );

  useEffect(() => {
    applyThemeToDocument(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage access errors
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeName) => {
    applyThemeToDocument(next);
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) =>
      current === 'mono-dark' ? 'kanso-light' : 'mono-dark',
    );
  }, []);

  return {
    theme,
    setTheme,
    toggleTheme,
  };
}
