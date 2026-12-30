import { useEffect } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import type { CountingDirection } from '../../../types/component';
import { formatNumericValue } from './easing';
import { useStepCounter } from './useStepCounter';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface CountingNumberAnimationProps {
  startValue: number;
  targetValue: number;
  step: number;
  intervalMs: number;
  direction: CountingDirection;
  decimals: number;
  useGrouping: boolean;
  prefix: string;
  suffix: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor?: string;
  fontSize: number;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function CountingNumberAnimation({
  startValue,
  targetValue,
  step,
  intervalMs,
  direction,
  decimals,
  useGrouping,
  prefix,
  suffix,
  primaryColor,
  secondaryColor,
  backgroundColor,
  fontSize,
  autoPlay = true,
  onControllerReady,
}: CountingNumberAnimationProps) {
  const controller = useStepCounter({
    startValue,
    targetValue,
    step,
    intervalMs,
    direction,
    autoPlay,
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

  const formatted = formatNumericValue(controller.value, { decimals, useGrouping });
  const characters = `${prefix}${formatted}${suffix}`.split('');
  const isDown = direction === 'down';

  return (
    <div
      className="flex w-full max-w-lg flex-col items-center rounded-2xl border p-6 transition-colors sm:p-7"
      style={{
        backgroundColor: backgroundColor || 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      data-component="counting-number-animation"
      data-value={String(controller.value)}
      data-direction={direction}
    >
      <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{
            backgroundColor: `${primaryColor}18`,
            color: primaryColor,
          }}
        >
          {isDown ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />}
          Counting {isDown ? 'Down' : 'Up'}
        </span>

        <span
          className="rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          {isDown ? '-' : '+'}
          {step} / {intervalMs}ms
        </span>
      </div>

      {/* Mechanical tile readout — visually distinct from Animated Number Counter */}
      <div
        className="flex flex-wrap items-center justify-center gap-1.5"
        role="status"
        aria-live="off"
        aria-label={`${prefix}${formatted}${suffix}`}
      >
        {characters.map((ch, idx) => {
          const isNumeric = /\d/.test(ch);
          return isNumeric ? (
            <span
              key={`${idx}`}
              className="inline-flex items-center justify-center rounded-xl border font-mono font-bold tabular-nums shadow-xs transition-colors"
              style={{
                minWidth: `${Math.max(30, fontSize * 0.78)}px`,
                height: `${Math.max(46, fontSize * 1.32)}px`,
                fontSize: `${fontSize}px`,
                backgroundColor: 'var(--bg-subtle)',
                borderColor:
                  controller.playbackState === 'playing'
                    ? `${primaryColor}66`
                    : 'var(--border-default)',
                color: primaryColor,
              }}
            >
              {ch}
            </span>
          ) : (
            <span
              key={`${idx}`}
              className="px-0.5 font-mono font-semibold"
              style={{
                fontSize: `${Math.max(18, fontSize * 0.72)}px`,
                color: secondaryColor,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>

      <div className="mt-5 w-full space-y-2">
        <div
          className="h-1.5 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-muted)' }}
          aria-hidden="true"
        >
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${(controller.progress * 100).toFixed(1)}%`,
              background: `linear-gradient(90deg, ${primaryColor}, ${secondaryColor})`,
            }}
          />
        </div>
        <div
          className="flex items-center justify-between font-mono text-[11px] tabular-nums"
          style={{ color: 'var(--text-subtle)' }}
        >
          <span>
            Tick {controller.ticks} / {controller.totalTicks}
          </span>
          <span>
            Range: {formatNumericValue(Math.min(startValue, targetValue), { decimals })}–
            {formatNumericValue(Math.max(startValue, targetValue), { decimals })}
          </span>
        </div>
      </div>
    </div>
  );
}
