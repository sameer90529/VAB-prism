import { useEffect } from 'react';
import type { EasingPreset } from '../../../types/component';
import { clamp, formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface PercentageCounterProps {
  percentage: number;
  decimals: number;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  trackColor?: string;
  backgroundColor?: string;
  fontSize: number;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function PercentageCounter({
  percentage,
  decimals,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  trackColor,
  backgroundColor,
  fontSize,
  autoPlay = true,
  onControllerReady,
}: PercentageCounterProps) {
  const safeTarget = clamp(percentage, 0, 100);
  const controller = useRafProgress({
    durationMs,
    easing,
    autoPlay,
    restartKey: `${safeTarget}:${durationMs}:${easing}`,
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

  const current = safeTarget * controller.easedProgress;
  const formatted = formatNumericValue(current, { decimals, useGrouping: false });

  return (
    <div
      className="flex w-full max-w-sm flex-col items-center rounded-2xl border px-8 py-9 text-center transition-colors"
      style={{
        backgroundColor: backgroundColor || 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Number(current.toFixed(decimals))}
      aria-label="Percentage counter"
      data-component="percentage-counter"
      data-value={current.toFixed(decimals)}
    >
      <div className="inline-flex items-baseline gap-1 font-bold leading-none tracking-tight tabular-nums">
        <span
          style={{
            fontSize: `${fontSize}px`,
            color: primaryColor,
          }}
        >
          {formatted}
        </span>
        <span
          className="font-semibold"
          style={{
            fontSize: `${Math.max(18, fontSize * 0.5)}px`,
            color: secondaryColor,
          }}
        >
          %
        </span>
      </div>

      <div
        className="mt-5 h-2 w-full max-w-[220px] overflow-hidden rounded-full"
        style={{ backgroundColor: trackColor || 'var(--bg-muted)' }}
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${current}%`,
            background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
          }}
        />
      </div>

      <div
        className="mt-2.5 flex w-full max-w-[220px] justify-between text-[11px] font-medium tabular-nums"
        style={{ color: 'var(--text-subtle)' }}
      >
        <span>0%</span>
        <span>Target: {formatNumericValue(safeTarget, { decimals, useGrouping: false })}%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
