import { useEffect, useState } from 'react';
import type { EasingPreset, RingDatum, StrokeCapPreset } from '../../../types/component';
import { applyEasing, clamp } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface ProgressRingAnimationProps {
  rings: RingDatum[];
  componentSize: number;
  strokeWidth: number;
  strokeCap: StrokeCapPreset;
  trackColor: string;
  durationMs: number;
  staggerMs: number;
  easing: EasingPreset;
  showLabels: boolean;
  centerText: string;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function ProgressRingAnimation({
  rings,
  componentSize,
  strokeWidth,
  strokeCap,
  trackColor,
  durationMs,
  staggerMs,
  easing,
  showLabels,
  centerText,
  autoPlay = true,
  onControllerReady,
}: ProgressRingAnimationProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const safeSize = clamp(componentSize, 140, 280);
  const totalDuration = durationMs + Math.max(0, rings.length - 1) * staggerMs;

  const controller = useRafProgress({
    durationMs: totalDuration,
    easing: 'linear',
    autoPlay,
    restartKey: `${durationMs}:${staggerMs}:${easing}:${rings.map((r) => r.value).join(',')}`,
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
  const center = safeSize / 2;
  const gap = 5;
  const safeStroke = clamp(strokeWidth, 6, Math.max(8, Math.floor((safeSize / 2 - 24) / rings.length) - gap));
  const averagePct =
    rings.length === 0
      ? 0
      : Math.round(rings.reduce((sum, r) => sum + clamp(r.value, 0, 100), 0) / rings.length);
  const activeRing = activeIdx !== null ? rings[activeIdx] : null;

  return (
    <div
      className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8"
      data-component="progress-ring-animation"
      data-progress={controller.rawProgress.toFixed(3)}
    >
      <div
        className="relative inline-flex shrink-0 items-center justify-center"
        style={{ width: `${safeSize}px`, height: `${safeSize}px` }}
      >
        <svg
          width={safeSize}
          height={safeSize}
          viewBox={`0 0 ${safeSize} ${safeSize}`}
          className="-rotate-90 block"
        >
          {rings.map((ring, idx) => {
            const radius = Math.max(16, center - safeStroke / 2 - 4 - idx * (safeStroke + gap));
            const circumference = 2 * Math.PI * radius;
            const localRaw = Math.max(
              0,
              Math.min(1, (elapsedMs - idx * staggerMs) / Math.max(100, durationMs))
            );
            const eased = applyEasing(localRaw, easing);
            const pct = clamp(ring.value, 0, 100) * eased;
            const offset = circumference * (1 - pct / 100);
            const dimmed = activeIdx !== null && activeIdx !== idx;

            return (
              <g
                key={`${ring.label}-${idx}`}
                style={{ opacity: dimmed ? 0.3 : 1, transition: 'opacity 160ms ease' }}
              >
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
                  stroke={ring.color}
                  strokeWidth={safeStroke}
                  strokeLinecap={strokeCap}
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className="cursor-pointer"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                />
              </g>
            );
          })}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span
            className="text-2xl font-bold leading-none tabular-nums"
            style={{ color: activeRing ? activeRing.color : 'var(--text-primary)' }}
          >
            {activeRing ? `${Math.round(activeRing.value)}%` : `${Math.round(averagePct * controller.rawProgress)}%`}
          </span>
          <span className="mt-1 text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
            {activeRing ? activeRing.label : centerText}
          </span>
        </div>
      </div>

      {showLabels && (
        <ul className="space-y-2.5" aria-label="Progress ring legend">
          {rings.map((ring, idx) => {
            const isActive = activeIdx === idx;
            return (
              <li key={`${ring.label}-${idx}`}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onMouseLeave={() => setActiveIdx(null)}
                  onFocus={() => setActiveIdx(idx)}
                  onBlur={() => setActiveIdx(null)}
                  className="flex w-44 cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left transition-colors"
                  style={{
                    backgroundColor: isActive ? 'var(--bg-muted)' : 'var(--bg-card)',
                    borderColor: isActive ? ring.color : 'var(--border-default)',
                  }}
                >
                  <span className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: ring.color }}
                    />
                    {ring.label}
                  </span>
                  <span className="font-mono text-xs font-bold tabular-nums" style={{ color: ring.color }}>
                    {Math.round(clamp(ring.value, 0, 100))}%
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
