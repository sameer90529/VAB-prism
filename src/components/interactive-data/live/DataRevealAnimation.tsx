import { useEffect } from 'react';
import type { EasingPreset, RevealDirection, StatItem } from '../../../types/component';
import { applyEasing, formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface DataRevealAnimationProps {
  items: StatItem[];
  revealDirection: RevealDirection;
  durationMs: number;
  staggerMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  showLabels: boolean;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function DataRevealAnimation({
  items,
  revealDirection,
  durationMs,
  staggerMs,
  easing,
  primaryColor,
  secondaryColor,
  showLabels,
  autoPlay = true,
  onControllerReady,
}: DataRevealAnimationProps) {
  const totalDuration = durationMs + Math.max(0, items.length - 1) * staggerMs;
  const controller = useRafProgress({
    durationMs: totalDuration,
    easing: 'linear',
    autoPlay,
    restartKey: `${revealDirection}:${durationMs}:${staggerMs}:${easing}:${items.map((i) => i.value).join(',')}`,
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

  return (
    <div
      className="w-full max-w-lg rounded-2xl border p-6"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      data-component="data-reveal-animation"
      data-direction={revealDirection}
      data-progress={controller.rawProgress.toFixed(3)}
    >
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-subtle)' }}>
          Masked Reveal Feed
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize"
          style={{ backgroundColor: `${primaryColor}18`, color: primaryColor }}
        >
          Direction: {revealDirection}
        </span>
      </div>

      <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
        {items.map((item, idx) => {
          const offset = idx * staggerMs;
          const localRaw = Math.max(
            0,
            Math.min(1, (elapsedMs - offset) / Math.max(100, durationMs))
          );
          const eased = applyEasing(localRaw, easing);
          const clipPct = ((1 - eased) * 100).toFixed(1);

          const clipPath =
            revealDirection === 'left'
              ? `inset(0 ${clipPct}% 0 0)`
              : revealDirection === 'down'
                ? `inset(0 0 ${clipPct}% 0)`
                : `inset(${clipPct}% 0 0 0)`;

          const translate =
            revealDirection === 'left'
              ? `translateX(${((1 - eased) * -18).toFixed(2)}px)`
              : revealDirection === 'down'
                ? `translateY(${((1 - eased) * -14).toFixed(2)}px)`
                : `translateY(${((1 - eased) * 14).toFixed(2)}px)`;

          return (
            <div key={`${item.label}-${idx}`} className="overflow-hidden py-3.5 first:pt-1 last:pb-1">
              <div
                className="flex items-center justify-between gap-4"
                style={{
                  clipPath,
                  opacity: eased,
                  transform: translate,
                }}
              >
                <div>
                  {showLabels && (
                    <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {item.label}
                    </div>
                  )}
                  {item.delta && (
                    <div className="mt-0.5 text-xs font-medium" style={{ color: secondaryColor }}>
                      {item.delta}
                    </div>
                  )}
                </div>

                <div
                  className="font-mono text-xl font-bold tabular-nums"
                  style={{ color: idx % 2 === 0 ? primaryColor : secondaryColor }}
                >
                  {item.prefix}
                  {formatNumericValue(item.value, {
                    decimals: Number.isInteger(item.value) ? 0 : 1,
                    useGrouping: true,
                  })}
                  {item.suffix}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
