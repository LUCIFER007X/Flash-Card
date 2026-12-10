import { useCallback, useEffect, useLayoutEffect, useState } from 'react';

export interface SlidingIndicatorState {
  x: number;
  width: number;
  ready: boolean;
}

/**
 * Measures the active `[data-tab-key]` element inside a segmented tab container
 * and returns a GPU-composited `transform: translate3d(x, 0, 0)` + `width` style
 * so the active pill glides smoothly across tabs on click, delayed mount, and resize.
 */
export function useSlidingIndicator<T extends string>(activeKey: T) {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [indicator, setIndicator] = useState<SlidingIndicatorState>({
    x: 0,
    width: 0,
    ready: false,
  });

  const measure = useCallback(
    (node: HTMLElement | null, key: T) => {
      if (!node) {
        return;
      }
      const activeEl = node.querySelector<HTMLElement>(
        `[data-tab-key="${CSS.escape(key)}"]`,
      );
      if (!activeEl) {
        return;
      }
      const nextX = activeEl.offsetLeft;
      const nextWidth = activeEl.offsetWidth;
      if (nextWidth <= 0) {
        return;
      }
      setIndicator((prev) =>
        prev.ready && prev.x === nextX && prev.width === nextWidth
          ? prev
          : { x: nextX, width: nextWidth, ready: true },
      );
    },
    [],
  );

  useLayoutEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      measure(container, activeKey);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [container, activeKey, measure]);

  useEffect(() => {
    if (!container || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(() => {
      measure(container, activeKey);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [container, activeKey, measure]);

  const indicatorStyle: React.CSSProperties = {
    transform: `translate3d(${indicator.x}px, 0, 0)`,
    width: `${indicator.width}px`,
    opacity: indicator.ready ? 1 : 0,
  };

  return {
    setContainer,
    indicatorStyle,
  };
}
