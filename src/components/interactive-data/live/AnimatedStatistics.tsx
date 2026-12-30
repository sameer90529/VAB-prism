import { useEffect } from 'react';
import type { EasingPreset, StatItem } from '../../../types/component';
import { applyEasing, formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface AnimatedStatisticsProps {
  items: StatItem[];
  columns: 2 | 3 | 4;
  durationMs: number;
  staggerMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  fontSize: number;
  showLabels: boolean;
  useGrouping: boolean;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function AnimatedStatistics({
  items,
  columns,
  durationMs,
  staggerMs,
  easing,
  primaryColor,
  secondaryColor,
  fontSize,
  showLabels,
  useGrouping,
  autoPlay = true,
  onControllerReady,
}: AnimatedStatisticsProps) {
  const totalDuration = durationMs + Math.max(0, items.length - 1) * staggerMs;
  const controller = useRafProgress({
    durationMs: totalDuration,
    easing: 'linear',
    autoPlay,
    restartKey: `${durationMs}:${staggerMs}:${easing}:${items.map((i) => i.value).join(',')}`,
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

  const elapsedMs = controller.rawProgress * totalDuration;
  const gridClass =
    columns === 4
      ? 'grid-cols-2 lg:grid-cols-4'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-3'
        : 'grid-cols-1 sm:grid-cols-2';

  return (
    <div
      className={`grid w-full max-w-2xl gap-3.5 ${gridClass}`}
      data-component="animated-statistics"
      data-progress={controller.rawProgress.toFixed(3)}
    >
      {items.map((item, idx) => {
        const startOffset = idx * staggerMs;
        const localRaw = Math.max(
          0,
          Math.min(1, (elapsedMs - startOffset) / Math.max(100, durationMs))
        );
        const eased = applyEasing(localRaw, easing);
        const current = item.value * eased;
        const decimals = Number.isInteger(item.value) ? 0 : 1;
        const isNegative = (item.delta ?? '').trim().startsWith('-');

        return (
          <div
            key={`${item.label}-${idx}`}
            className="flex flex-col rounded-2xl border p-5 transition-colors"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-xs)',
              opacity: 0.3 + eased * 0.7,
              transform: `translateY(${((1 - eased) * 10).toFixed(2)}px)`,
            }}
          >
            {showLabels && (
              <span
                className="text-xs font-medium"
                style={{ color: 'var(--text-muted)' }}
              >
                {item.label}
              </span>
            )}

            <div
              className="mt-2 font-bold leading-tight tracking-tight tabular-nums"
              style={{
                fontSize: `${fontSize}px`,
                color: idx % 2 === 0 ? primaryColor : secondaryColor,
              }}
              data-stat-value={current.toFixed(decimals)}
            >
              {item.prefix}
              {formatNumericValue(current, { decimals, useGrouping })}
              {item.suffix}
            </div>

            {item.delta && (
              <span
                className="mt-2.5 inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
                style={{
                  backgroundColor: isNegative
                    ? 'rgba(239, 68, 68, 0.12)'
                    : 'rgba(16, 185, 129, 0.12)',
                  color: isNegative ? '#ef4444' : '#059669',
                }}
              >
                {item.delta}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
