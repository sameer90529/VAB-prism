import { useEffect } from 'react';
import type { EasingPreset } from '../../../types/component';
import { formatNumericValue } from './easing';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface NumberTickerProps {
  targetValue: number;
  decimals: number;
  useGrouping: boolean;
  prefix: string;
  suffix: string;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  fontSize: number;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function NumberTicker({
  targetValue,
  decimals,
  useGrouping,
  prefix,
  suffix,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  fontSize,
  autoPlay = true,
  onControllerReady,
}: NumberTickerProps) {
  const controller = useRafProgress({
    durationMs,
    easing,
    autoPlay,
    restartKey: `${targetValue}:${decimals}:${durationMs}:${easing}`,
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

  const absTarget = Math.abs(targetValue);
  const formattedTarget = formatNumericValue(absTarget, { decimals, useGrouping });
  const isNegative = targetValue < 0;
  const fullChars = `${isNegative ? '-' : ''}${prefix}${formattedTarget}${suffix}`.split('');
  const cellHeight = Math.round(fontSize * 1.28);
  const digitCount = fullChars.filter((c) => /\d/.test(c)).length;

  let digitCursor = 0;

  return (
    <div
      className="flex flex-col items-center rounded-2xl border px-7 py-8"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      role="status"
      aria-live="off"
      aria-label={`${isNegative ? '-' : ''}${prefix}${formattedTarget}${suffix}`}
      data-component="number-ticker"
      data-progress={controller.easedProgress.toFixed(3)}
    >
      <div
        className="inline-flex items-center font-mono font-bold tabular-nums"
        style={{ fontSize: `${fontSize}px`, height: `${cellHeight}px` }}
      >
        {fullChars.map((ch, idx) => {
          if (!/\d/.test(ch)) {
            return (
              <span
                key={`sep-${idx}`}
                className="flex items-center justify-center px-0.5 leading-none"
                style={{
                  color: secondaryColor,
                  height: `${cellHeight}px`,
                }}
              >
                {ch}
              </span>
            );
          }

          const targetDigit = Number(ch);
          const colIndex = digitCursor++;
          // Stagger right-most digits to spin slightly further for realistic slot-reel feel
          const extraTurns = digitCount - 1 - colIndex === 0 ? 10 : 0;
          const totalTravel = targetDigit + extraTurns;
          const reelPosition = totalTravel * controller.easedProgress;
          const activeLoopPos = reelPosition % 10;

          return (
            <div
              key={`reel-${idx}-${digitCount}`}
              className="relative overflow-hidden"
              style={{
                width: `${Math.max(24, fontSize * 0.64)}px`,
                height: `${cellHeight}px`,
              }}
              aria-hidden="true"
            >
              <div
                className="flex flex-col"
                style={{
                  transform: `translate3d(0, ${-activeLoopPos * cellHeight}px, 0)`,
                }}
              >
                {[...DIGITS, 0].map((d, dIdx) => (
                  <span
                    key={dIdx}
                    className="flex items-center justify-center leading-none"
                    style={{
                      height: `${cellHeight}px`,
                      color: colIndex === digitCount - 1 ? primaryColor : 'var(--text-primary)',
                    }}
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="mt-4 flex items-center gap-2 text-[11px] font-medium"
        style={{ color: 'var(--text-subtle)' }}
      >
        <span>Independent vertical digit reels</span>
        <span aria-hidden="true">•</span>
        <span className="tabular-nums">
          Target: {isNegative ? '-' : ''}
          {prefix}
          {formattedTarget}
          {suffix}
        </span>
      </div>
    </div>
  );
}
