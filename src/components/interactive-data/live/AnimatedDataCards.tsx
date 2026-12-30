import { useEffect } from 'react';
import type { DataCardItem, EasingPreset } from '../../../types/component';
import { formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface AnimatedDataCardsProps {
  cards: DataCardItem[];
  columns: 2 | 3 | 4;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  strokeWidth: number;
  showAreaFill: boolean;
  showPoints: boolean;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

function buildSparklinePath(series: number[], width: number, height: number, pad = 4) {
  if (series.length < 2) return { line: '', area: '', pts: [] as { x: number; y: number }[] };
  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = Math.max(1, max - min);
  const pts = series.map((val, idx) => ({
    x: pad + (idx / (series.length - 1)) * (width - pad * 2),
    y: height - pad - ((val - min) / range) * (height - pad * 2),
  }));
  const line = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
  return { line, area, pts };
}

export function AnimatedDataCards({
  cards,
  columns,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  strokeWidth,
  showAreaFill,
  showPoints,
  autoPlay = true,
  onControllerReady,
}: AnimatedDataCardsProps) {
  const controller = useRafProgress({
    durationMs,
    easing,
    autoPlay,
    restartKey: `${durationMs}:${easing}:${cards.map((c) => c.value).join(',')}`,
  });

  useEffect(() => {
    onControllerReady?.({
      playbackState: controller.playbackState,
      play: controller.play,
      pause: controller.pause,
      resume: controller.resume,
      replay: controller.replay,
      reset: controller.reset,
    });
  }, [
    controller.playbackState,
    controller.play,
    controller.pause,
    controller.resume,
    controller.replay,
    controller.reset,
    onControllerReady,
  ]);

  const gridClass =
    columns === 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div
      className={`grid w-full max-w-2xl gap-4 ${gridClass}`}
      data-component="animated-data-cards"
      data-progress={controller.easedProgress.toFixed(3)}
    >
      {cards.map((card, idx) => {
        const accent = idx % 2 === 0 ? primaryColor : secondaryColor;
        const { line, area, pts } = buildSparklinePath(card.series, 160, 44);
        const animatedVal = card.value * controller.easedProgress;
        const decimals = Number.isInteger(card.value) ? 0 : 1;

        return (
          <div
            key={`${card.title}-${idx}`}
            className="flex flex-col rounded-2xl border p-5 transition-all hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-xs)',
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                {card.title}
              </span>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  backgroundColor: card.positive
                    ? 'rgba(16, 185, 129, 0.12)'
                    : 'rgba(239, 68, 68, 0.12)',
                  color: card.positive ? '#059669' : '#ef4444',
                }}
              >
                {card.delta}
              </span>
            </div>

            <div
              className="mt-2 text-2xl font-bold tracking-tight tabular-nums"
              style={{ color: 'var(--text-primary)' }}
            >
              {card.prefix}
              {formatNumericValue(animatedVal, { decimals, useGrouping: true })}
              {card.suffix}
            </div>

            <svg viewBox="0 0 160 44" className="mt-4 h-11 w-full overflow-visible" fill="none">
              {showAreaFill && area && (
                <path
                  d={area}
                  fill={accent}
                  fillOpacity={0.12 * controller.easedProgress}
                />
              )}
              {line && (
                <path
                  d={line}
                  stroke={accent}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset={(1 - controller.easedProgress) * 100}
                />
              )}
              {showPoints &&
                controller.easedProgress > 0.85 &&
                pts.map((p, pIdx) => (
                  <circle
                    key={pIdx}
                    cx={p.x}
                    cy={p.y}
                    r={pIdx === pts.length - 1 ? 3.5 : 2}
                    fill={accent}
                    opacity={Math.min(1, (controller.easedProgress - 0.85) / 0.15)}
                  />
                ))}
            </svg>
          </div>
        );
      })}
    </div>
  );
}
