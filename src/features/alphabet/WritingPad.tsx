import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { IconEye, IconEyeOff, IconTrash, IconUndo } from '@/components/Icons';

export interface WritingPadProps {
  symbol: string;
  romanization?: string;
  thaiHint?: string;
}

interface StrokePoint {
  x: number;
  y: number;
  pressure: number;
}

interface Stroke {
  points: StrokePoint[];
  isPen: boolean;
}

interface PadState {
  symbol: string;
  strokes: Stroke[];
}

const EMPTY_STROKES: Stroke[] = [];

function drawStroke(
  ctx: CanvasRenderingContext2D,
  stroke: Stroke,
  cssWidth: number,
  cssHeight: number,
  inkColor: string,
) {
  const { points } = stroke;
  if (points.length === 0) return;

  const baseWidth = Math.max(4, Math.min(cssWidth, cssHeight) * 0.026);

  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.fillStyle = inkColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = 1;

  const first = points[0]!;
  if (points.length === 1) {
    const radius =
      (baseWidth * (stroke.isPen ? 0.65 + 0.7 * first.pressure : 1)) / 2;
    ctx.beginPath();
    ctx.arc(first.x * cssWidth, first.y * cssHeight, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stroke.isPen) {
    for (let i = 1; i < points.length; i += 1) {
      const prev = points[i - 1]!;
      const curr = points[i]!;
      const pressure = (prev.pressure + curr.pressure) / 2;
      ctx.lineWidth = baseWidth * (0.55 + 0.85 * pressure);
      ctx.beginPath();
      ctx.moveTo(prev.x * cssWidth, prev.y * cssHeight);
      ctx.lineTo(curr.x * cssWidth, curr.y * cssHeight);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  ctx.lineWidth = baseWidth;
  ctx.beginPath();
  ctx.moveTo(first.x * cssWidth, first.y * cssHeight);

  if (points.length === 2) {
    const second = points[1]!;
    ctx.lineTo(second.x * cssWidth, second.y * cssHeight);
  } else {
    for (let i = 1; i < points.length - 1; i += 1) {
      const curr = points[i]!;
      const next = points[i + 1]!;
      const midX = ((curr.x + next.x) / 2) * cssWidth;
      const midY = ((curr.y + next.y) / 2) * cssHeight;
      ctx.quadraticCurveTo(curr.x * cssWidth, curr.y * cssHeight, midX, midY);
    }
    const last = points[points.length - 1]!;
    ctx.lineTo(last.x * cssWidth, last.y * cssHeight);
  }

  ctx.stroke();
  ctx.restore();
}

export function WritingPad({
  symbol,
  romanization,
  thaiHint,
}: WritingPadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);
  const prevSymbolRef = useRef<string>(symbol);

  const [showWatermark, setShowWatermark] = useState(true);
  const [padState, setPadState] = useState<PadState>(() => ({
    symbol,
    strokes: EMPTY_STROKES,
  }));

  const committedStrokes =
    padState.symbol === symbol ? padState.strokes : EMPTY_STROKES;
  const strokeCount = committedStrokes.length;

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const cssWidth = rect.width;
    const cssHeight = rect.height;
    if (cssWidth <= 0 || cssHeight <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetWidth = Math.round(cssWidth * dpr);
    const targetHeight = Math.round(cssHeight * dpr);
    if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const rootStyle = getComputedStyle(document.documentElement);
    const canvasStyle = getComputedStyle(canvas);
    const inkColor =
      rootStyle.getPropertyValue('--ink-primary').trim() || canvasStyle.color;
    const gridColor =
      rootStyle.getPropertyValue('--border-hairline').trim() ||
      canvasStyle.borderTopColor ||
      inkColor;
    const fontFamily =
      rootStyle.getPropertyValue('--font-sans').trim() ||
      canvasStyle.fontFamily ||
      'sans-serif';

    const inset = 10;
    const midX = cssWidth / 2;
    const midY = cssHeight / 2;

    // Subtle calligraphy diagonal guides
    ctx.save();
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.setLineDash([3, 6]);
    ctx.beginPath();
    ctx.moveTo(inset, inset);
    ctx.lineTo(cssWidth - inset, cssHeight - inset);
    ctx.moveTo(cssWidth - inset, inset);
    ctx.lineTo(inset, cssHeight - inset);
    ctx.stroke();
    ctx.restore();

    // Dotted 4-quadrant calligraphy crosshair guide lines
    ctx.save();
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1.25;
    ctx.globalAlpha = 0.95;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(midX, inset);
    ctx.lineTo(midX, cssHeight - inset);
    ctx.moveTo(inset, midY);
    ctx.lineTo(cssWidth - inset, midY);
    ctx.stroke();
    ctx.restore();

    // Faint reference watermark (~15% opacity)
    if (showWatermark && symbol.trim().length > 0) {
      ctx.save();
      let fontSize = Math.round(Math.min(cssWidth, cssHeight) * 0.6);
      ctx.font = `500 ${fontSize}px ${fontFamily}`;
      const maxWidth = cssWidth * 0.78;
      const measured = ctx.measureText(symbol).width;
      if (measured > maxWidth && measured > 0) {
        fontSize = Math.max(24, Math.floor(fontSize * (maxWidth / measured)));
        ctx.font = `500 ${fontSize}px ${fontFamily}`;
      }

      ctx.fillStyle = inkColor;
      ctx.globalAlpha = 0.15;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const metrics = ctx.measureText(symbol);
      const yOffset =
        Number.isFinite(metrics.actualBoundingBoxAscent) &&
        Number.isFinite(metrics.actualBoundingBoxDescent)
          ? (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) /
            2
          : 0;
      ctx.fillText(symbol, midX, midY + yOffset);
      ctx.restore();
    }

    // Committed strokes
    for (const stroke of committedStrokes) {
      drawStroke(ctx, stroke, cssWidth, cssHeight, inkColor);
    }

    // Active in-progress stroke
    if (activeStrokeRef.current) {
      drawStroke(ctx, activeStrokeRef.current, cssWidth, cssHeight, inkColor);
    }
  }, [committedStrokes, showWatermark, symbol]);

  const renderCanvasRef = useRef<() => void>(renderCanvas);

  useEffect(() => {
    if (prevSymbolRef.current !== symbol) {
      prevSymbolRef.current = symbol;
      activePointerIdRef.current = null;
      activeStrokeRef.current = null;
    }
    renderCanvasRef.current = renderCanvas;
    renderCanvas();
  }, [symbol, renderCanvas]);

  useEffect(() => {
    const triggerRedraw = () => {
      renderCanvasRef.current();
    };

    const themeObserver = new MutationObserver(triggerRedraw);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class', 'style'],
    });

    const canvas = canvasRef.current;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas
        ? new ResizeObserver(triggerRedraw)
        : null;
    if (resizeObserver && canvas) {
      resizeObserver.observe(canvas);
    }

    window.addEventListener('resize', triggerRedraw);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) triggerRedraw();
      });
    }

    return () => {
      cancelled = true;
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', triggerRedraw);
    };
  }, []);

  const getNormalizedPoint = (
    e: ReactPointerEvent<HTMLCanvasElement>,
  ): StrokePoint | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const pressure =
      e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
    return { x, y, pressure };
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (activePointerIdRef.current !== null) return;

    const point = getNormalizedPoint(e);
    if (!point) return;

    activePointerIdRef.current = e.pointerId;
    activeStrokeRef.current = {
      points: [point],
      isPen: e.pointerType === 'pen',
    };

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture support
    }

    renderCanvas();
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const activeStroke = activeStrokeRef.current;
    if (!activeStroke) return;

    const point = getNormalizedPoint(e);
    if (!point) return;

    const last = activeStroke.points[activeStroke.points.length - 1];
    if (last) {
      const dx = point.x - last.x;
      const dy = point.y - last.y;
      if (dx * dx + dy * dy < 0.000012) return;
    }

    activeStroke.points.push(point);
    renderCanvas();
  };

  const finishStroke = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;

    const finished = activeStrokeRef.current;
    activePointerIdRef.current = null;
    activeStrokeRef.current = null;

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors when capture is already lost
    }

    if (finished && finished.points.length > 0) {
      setPadState((prev) => ({
        symbol,
        strokes: [
          ...(prev.symbol === symbol ? prev.strokes : EMPTY_STROKES),
          finished,
        ],
      }));
    } else {
      renderCanvas();
    }
  };

  const handleUndo = () => {
    activePointerIdRef.current = null;
    activeStrokeRef.current = null;
    setPadState((prev) => ({
      symbol,
      strokes:
        prev.symbol === symbol ? prev.strokes.slice(0, -1) : EMPTY_STROKES,
    }));
  };

  const handleClear = () => {
    activePointerIdRef.current = null;
    activeStrokeRef.current = null;
    setPadState({ symbol, strokes: EMPTY_STROKES });
  };

  return (
    <div
      className="liquid-glass-card flex flex-col gap-4 rounded-[var(--radius-lg)] border border-[var(--border-hairline)] p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5"
      aria-label={`กระดานฝึกเขียนตัวอักษร ${symbol}`}
    >
      {/* Square Calligraphy Canvas */}
      <div className="mx-auto w-full max-w-[248px] shrink-0 sm:mx-0 sm:w-[232px]">
        <div className="relative aspect-square w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            onLostPointerCapture={finishStroke}
            style={{ touchAction: 'none' }}
            aria-label={`พื้นที่ฝึกเขียน ${symbol}`}
            className="block h-full w-full cursor-crosshair touch-none select-none text-[var(--ink-primary)]"
          />
        </div>
      </div>

      {/* Header, Hint & Controls */}
      <div className="flex min-w-0 flex-1 flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                กระดานฝึกเขียน
              </h3>
              <span className="rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent-primary)]">
                {symbol}
              </span>
              {romanization && (
                <span className="font-mono text-xs font-medium text-[var(--ink-secondary)]">
                  {romanization}
                </span>
              )}
            </div>
            {thaiHint && (
              <p className="m-0 text-xs text-[var(--ink-secondary)]">
                เสียงเทียบไทย:{' '}
                <span className="font-medium text-[var(--ink-primary)]">
                  {thaiHint}
                </span>
              </p>
            )}
          </div>

          <span
            className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] tabular-nums"
            aria-live="polite"
          >
            {strokeCount} เส้น
          </span>
        </div>

        <p className="measure-prose m-0 text-xs text-[var(--ink-hint)]">
          {showWatermark
            ? 'ลากนิ้ว เมาส์ หรือปากกาลงบนช่องตารางเพื่อฝึกเขียนตามเส้นแบบจาง'
            : 'โหมดทดสอบความจำ — ซ่อนเส้นแบบแล้ว ลองเขียนด้วยตัวเองแล้วกดแสดงแบบเพื่อเทียบ'}
        </p>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowWatermark((prev) => !prev)}
            aria-pressed={!showWatermark}
            className={`tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              showWatermark
                ? 'border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] text-[var(--ink-primary)] hover:border-[var(--border-strong)]'
                : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent-primary)]'
            }`}
          >
            {showWatermark ? <IconEyeOff size={15} /> : <IconEye size={15} />}
            <span>{showWatermark ? 'ซ่อนแบบ' : 'แสดงแบบ'}</span>
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={strokeCount === 0}
            className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <IconUndo size={15} />
            <span>ย้อนเส้น</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={strokeCount === 0}
            className="tactile-press inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface-alt)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <IconTrash size={15} />
            <span>ล้างกระดาน</span>
          </button>
        </div>
      </div>
    </div>
  );
}
