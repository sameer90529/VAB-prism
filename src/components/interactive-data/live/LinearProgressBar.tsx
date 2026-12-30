import { useEffect } from 'react';
import type { BarStylePreset, EasingPreset } from '../../../types/component';
import { clamp, formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface LinearProgressBarProps {
  percentage: number;
  decimals: number;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  trackColor: string;
  barHeight: number;
  barStyle: BarStylePreset;
  showPercentage: boolean;
  title: string;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function LinearProgressBar({
  percentage,
  decimals,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  trackColor,
  barHeight,
  barStyle,
  showPercentage,
  title,
  autoPlay = true,
  onControllerReady,
}: LinearProgressBarProps) {
  const safeTarget = clamp(percentage, 0, 100);
  const safeHeight = clamp(barHeight, 6, 44);
  const radius = barStyle === 'rounded' ? '9999px' : '2px';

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

  return (
    <div
      className="w-full max-w-lg rounded-2xl border p-6"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      data-component="linear-progress-bar"
      data-value={current.toFixed(decimals)}
    >
      {(title || showPercentage) && (
        <div className="mb-2.5 flex items-center justify-between gap-4">
          <span
            className="truncate text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </span>
          {showPercentage && (
            <span
              className="shrink-0 font-mono text-sm font-bold tabular-nums"
              style={{ color: primaryColor }}
            >
              {formatNumericValue(current, { decimals, useGrouping: false })}%
            </span>
          )}
        </div>
      )}

      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Number(current.toFixed(decimals))}
        aria-label={title || 'Linear progress bar'}
        className="w-full overflow-hidden"
        style={{
          height: `${safeHeight}px`,
          backgroundColor: trackColor,
          borderRadius: radius,
        }}
      >
        <div
          className="h-full origin-left"
          style={{
            width: `${current}%`,
            borderRadius: radius,
            background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
          }}
        />
      </div>

      <div
        className="mt-2.5 flex justify-between text-[11px] font-medium tabular-nums"
        style={{ color: 'var(--text-subtle)' }}
      >
        <span>0%</span>
        <span>50%</span>
        <span>100%</span>
      </div>
    </div>
  );
}
