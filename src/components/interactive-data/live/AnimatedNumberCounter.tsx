import { useEffect } from 'react';
import type { EasingPreset, PlaybackState } from '../../../types/component';
import { formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';

export interface LiveControlHandle {
  playbackState: PlaybackState;
  play: () => void;
  pause: () => void;
  resume: () => void;
  replay: () => void;
  reset: () => void;
}

export interface AnimatedNumberCounterProps {
  startValue: number;
  targetValue: number;
  decimals: number;
  useGrouping: boolean;
  prefix: string;
  suffix: string;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor?: string;
  fontSize: number;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function AnimatedNumberCounter({
  startValue,
  targetValue,
  decimals,
  useGrouping,
  prefix,
  suffix,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  backgroundColor,
  fontSize,
  autoPlay = true,
  onControllerReady,
}: AnimatedNumberCounterProps) {
  const controller = useRafProgress({
    durationMs,
    easing,
    autoPlay,
    restartKey: `${startValue}:${targetValue}:${durationMs}:${easing}`,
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

  const current = startValue + (targetValue - startValue) * controller.easedProgress;
  const formatted = formatNumericValue(current, { decimals, useGrouping });

  return (
    <div
      className="flex w-full max-w-md flex-col items-center justify-center rounded-2xl border px-8 py-9 text-center transition-colors"
      style={{
        backgroundColor: backgroundColor || 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      role="status"
      aria-live="off"
      aria-label={`${prefix}${formatted}${suffix}`}
      data-component="animated-number-counter"
      data-value={current.toFixed(decimals)}
    >
      <div
        className="flex flex-wrap items-baseline justify-center font-bold leading-none tracking-tight tabular-nums"
        style={{ fontSize: `${fontSize}px` }}
      >
        {prefix && (
          <span
            className="mr-1 font-semibold opacity-85"
            style={{ color: secondaryColor, fontSize: `${Math.max(16, fontSize * 0.62)}px` }}
          >
            {prefix}
          </span>
        )}
        <span
          style={{
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
          }}
        >
          {formatted}
        </span>
        {suffix && (
          <span
            className="ml-1 font-semibold opacity-85"
            style={{ color: secondaryColor, fontSize: `${Math.max(16, fontSize * 0.54)}px` }}
          >
            {suffix}
          </span>
        )}
      </div>

      <div
        className="mt-4 flex items-center gap-2 text-xs font-medium tabular-nums"
        style={{ color: 'var(--text-subtle)' }}
      >
        <span>
          {prefix}
          {formatNumericValue(startValue, { decimals, useGrouping })}
          {suffix}
        </span>
        <span aria-hidden="true">→</span>
        <span>
          {prefix}
          {formatNumericValue(targetValue, { decimals, useGrouping })}
          {suffix}
        </span>
      </div>

      <div
        className="mt-3 h-1 w-36 overflow-hidden rounded-full"
        style={{ backgroundColor: 'var(--bg-muted)' }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full"
          style={{
            width: `${(controller.easedProgress * 100).toFixed(2)}%`,
            background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
          }}
        />
      </div>
    </div>
  );
}
