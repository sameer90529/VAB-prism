import { useEffect, useState } from 'react';
import type { BarDatum, ChartOrientation, EasingPreset } from '../../../types/component';
import { useRafProgress } from './useRafProgress';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface InteractiveBarChartProps {
  data: BarDatum[];
  orientation: ChartOrientation;
  maxValue: number;
  durationMs: number;
  easing: EasingPreset;
  primaryColor: string;
  secondaryColor: string;
  showValues: boolean;
  showLabels: boolean;
  showGrid: boolean;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

export function InteractiveBarChart({
  data,
  orientation,
  maxValue,
  durationMs,
  easing,
  primaryColor,
  secondaryColor,
  showValues,
  showLabels,
  showGrid,
  autoPlay = true,
  onControllerReady,
}: InteractiveBarChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const computedMax = Math.max(
    1,
    maxValue > 0 ? maxValue : Math.max(...data.map((d) => d.value), 1)
  );

  const controller = useRafProgress({
    durationMs,
    easing,
    autoPlay,
    restartKey: `${orientation}:${computedMax}:${durationMs}:${easing}:${data.map((d) => d.value).join(',')}`,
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

  const activeDatum = hoveredIdx !== null ? data[hoveredIdx] : null;

  return (
    <div
      className="w-full max-w-xl rounded-2xl border p-5 sm:p-6"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      data-component="interactive-bar-chart"
      data-orientation={orientation}
      data-progress={controller.easedProgress.toFixed(3)}
    >
      <div className="mb-4 flex min-h-[24px] items-center justify-between gap-2">
        <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
          {orientation === 'vertical' ? 'Vertical Bar Chart' : 'Horizontal Bar Chart'}
        </span>
        {activeDatum ? (
          <span
            className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold text-white"
            style={{ background: activeDatum.color || primaryColor }}
          >
            {activeDatum.label}: {activeDatum.value} (
            {Math.round((activeDatum.value / computedMax) * 100)}%)
          </span>
        ) : (
          <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
            Hover or focus a bar to inspect
          </span>
        )}
      </div>

      {orientation === 'vertical' ? (
        <div className="relative pt-4">
          {showGrid && (
            <div className="pointer-events-none absolute inset-x-0 bottom-7 top-4 flex flex-col justify-between" aria-hidden="true">
              {[1, 0.75, 0.5, 0.25, 0].map((tick) => (
                <div
                  key={tick}
                  className="flex items-center gap-2 border-t text-[10px] tabular-nums"
                  style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-subtle)' }}
                >
                  <span className="-mt-4 w-7 text-right">{Math.round(computedMax * tick)}</span>
                </div>
              ))}
            </div>
          )}

          <div className={`relative flex h-52 items-end justify-around gap-2 sm:gap-3 ${showGrid ? 'pl-9' : ''}`}>
            {data.map((datum, idx) => {
              const targetPct = Math.min(100, (datum.value / computedMax) * 100);
              const animatedPct = targetPct * controller.easedProgress;
              const isHovered = hoveredIdx === idx;
              const fillColor = datum.color || (idx % 2 === 0 ? primaryColor : secondaryColor);

              return (
                <button
                  key={`${datum.label}-${idx}`}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end bg-transparent p-0 focus:outline-none"
                  aria-label={`${datum.label}: ${datum.value}`}
                >
                  {showValues && (
                    <span
                      className="mb-1.5 font-mono text-[11px] font-semibold tabular-nums transition-opacity"
                      style={{
                        color: isHovered ? fillColor : 'var(--text-muted)',
                      }}
                    >
                      {Math.round(datum.value * controller.easedProgress)}
                    </span>
                  )}

                  <div
                    className="w-full max-w-[44px] rounded-t-lg transition-transform"
                    style={{
                      height: `${Math.max(2, animatedPct)}%`,
                      background: `linear-gradient(180deg, ${fillColor}, ${secondaryColor}dd)`,
                      opacity: hoveredIdx === null || isHovered ? 1 : 0.45,
                      transform: isHovered ? 'scaleX(1.06)' : 'scaleX(1)',
                    }}
                  />

                  {showLabels && (
                    <span
                      className="mt-2 truncate text-[11px] font-medium"
                      style={{
                        color: isHovered ? 'var(--text-primary)' : 'var(--text-subtle)',
                      }}
                    >
                      {datum.label}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-3.5">
          {data.map((datum, idx) => {
            const targetPct = Math.min(100, (datum.value / computedMax) * 100);
            const animatedPct = targetPct * controller.easedProgress;
            const isHovered = hoveredIdx === idx;
            const fillColor = datum.color || (idx % 2 === 0 ? primaryColor : secondaryColor);

            return (
              <button
                key={`${datum.label}-${idx}`}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                className="flex w-full cursor-pointer flex-col gap-1.5 bg-transparent p-0 text-left focus:outline-none"
                aria-label={`${datum.label}: ${datum.value}`}
              >
                <div className="flex items-center justify-between text-xs">
                  {showLabels && (
                    <span
                      className="font-medium"
                      style={{ color: isHovered ? 'var(--text-primary)' : 'var(--text-secondary)' }}
                    >
                      {datum.label}
                    </span>
                  )}
                  {showValues && (
                    <span className="font-mono font-semibold tabular-nums" style={{ color: fillColor }}>
                      {Math.round(datum.value * controller.easedProgress)}
                    </span>
                  )}
                </div>
                <div
                  className="h-3.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: 'var(--bg-muted)' }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${animatedPct}%`,
                      background: `linear-gradient(90deg, ${fillColor}, ${secondaryColor})`,
                      opacity: hoveredIdx === null || isHovered ? 1 : 0.45,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
