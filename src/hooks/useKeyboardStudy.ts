import { useEffect } from 'react';
import type { RatingValue, StudyMode } from '../domain/types';

export interface UseKeyboardStudyOptions {
  enabled: boolean;
  isFlipped: boolean;
  mode: StudyMode;
  canUndo: boolean;
  onFlip: () => void;
  onRate: (rating: RatingValue) => void;
  onReplayAudio: () => void;
  onUndo: () => void;
}

const INTERACTIVE_BLOCK_SELECTOR =
  'input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="dialog"]';

function shouldIgnoreTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) {
    return false;
  }

  if (target instanceof HTMLElement && target.isContentEditable) {
    return true;
  }

  return target.closest(INTERACTIVE_BLOCK_SELECTOR) !== null;
}

function hasOpenModalDialog(): boolean {
  if (typeof document === 'undefined') {
    return false;
  }
  return document.querySelector('[role="dialog"][aria-modal="true"]') !== null;
}

export function useKeyboardStudy(options: UseKeyboardStudyOptions): void {
  const {
    enabled,
    isFlipped,
    mode,
    canUndo,
    onFlip,
    onRate,
    onReplayAudio,
    onUndo,
  } = options;

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        event.isComposing ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.repeat
      ) {
        return;
      }

      if (shouldIgnoreTarget(event.target) || hasOpenModalDialog()) {
        return;
      }

      if (event.code === 'Space' || event.key === ' ') {
        if (mode === 'flip' && !isFlipped) {
          event.preventDefault();
          onFlip();
        }
        return;
      }

      if (isFlipped) {
        if (event.key === '1') {
          onRate(1);
          return;
        }
        if (event.key === '2') {
          onRate(2);
          return;
        }
        if (event.key === '3') {
          onRate(3);
          return;
        }
        if (event.key === '4') {
          onRate(4);
          return;
        }
      }

      const lowerKey = event.key.toLowerCase();
      if (lowerKey === 'r') {
        onReplayAudio();
        return;
      }

      if (lowerKey === 'z' && canUndo) {
        onUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    enabled,
    isFlipped,
    mode,
    canUndo,
    onFlip,
    onRate,
    onReplayAudio,
    onUndo,
  ]);
}
