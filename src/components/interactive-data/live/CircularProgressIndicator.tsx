import { useEffect, useId } from 'react';
import type { EasingPreset, StrokeCapPreset } from '../../../types/component';
import { clamp, formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface CircularProgressIndicatorProps {
  percentage: number;
  decimals: number;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  trackColor: string;
  componentSize: number;
  strokeWidth: number;
  strokeCap: StrokeCapPreset;
  showPercentage: boolean;
  centerText: string;
  fontSize: number;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function CircularProgressIndicator({
  percentage,
  decimals,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  trackColor,
  componentSize,
  strokeWidth,
  strokeCap,
  showPercentage,
  centerText,
  fontSize,
  autoPlay = true,
  onControllerReady,
}: CircularProgressIndicatorProps) {
  const gradientId = useId().replace(/:/g, '');
  const safeTarget = clamp(percentage, 0, 100);
  const safeSize = clamp(componentSize, 96, 280);
  const safeStroke = clamp(strokeWidth, 4, Math.min(28, safeSize / 5));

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
  const center = safeSize / 2;
  const radius = Math.max(10, center - safeStroke / 2 - 2);
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - current / 100);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: `${safeSize}px`, height: `${safeSize}px` }}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Number(current.toFixed(decimals))}
      aria-label={centerText || 'Circular progress indicator'}
      data-component="circular-progress-indicator"
      data-value={current.toFixed(decimals)}
    >
      <svg
        width={safeSize}
        height={safeSize}
        viewBox={`0 0 ${safeSize} ${safeSize}`}
        className="-rotate-90 block"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={primaryColor} />
            <stop offset="100%" stopColor={secondaryColor} />
          </linearGradient>
        </defs>

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={safeStroke}
        />

        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={safeStroke}
          strokeLinecap={strokeCap}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>

      {/* Mathematically centered overlay at every SVG size */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
        {showPercentage && (
          <span
            className="font-bold leading-none tracking-tight tabular-nums"
            style={{
              fontSize: `${Math.min(fontSize, Math.max(16, safeSize * 0.24))}px`,
              color: 'var(--text-primary)',
            }}
          >
            {formatNumericValue(current, { decimals, useGrouping: false })}%
          </span>
        )}
        {centerText && (
          <span
            className="mt-1 max-w-full truncate text-[11px] font-medium"
            style={{ color: 'var(--text-muted)' }}
          >
            {centerText}
          </span>
        )}
      </div>
    </div>
  );
}
