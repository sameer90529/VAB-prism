import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import type {
  BarStylePreset,
  ComponentItem,
  CountingDirection,
  CustomizationState,
  EasingPreset,
  SizePreset,
  StrokeCapPreset,
} from '../../types/component';
import { EASING_OPTIONS } from '../interactive-data/live/easing';
import { CursorControls } from './CursorControls';
import { Phase3Controls } from './Phase3Controls';

interface CustomizationPanelProps {
  component?: ComponentItem;
  settings: CustomizationState;
  defaults: CustomizationState;
  onUpdate: (patch: Partial<CustomizationState>) => void;
  onReset: () => void;
}

const COLOR_SWATCHES = ['#6d4aff', '#2563eb', '#4f46e5', '#0ea5e9', '#10b981', '#18181b'];
const SIZE_OPTIONS: { value: SizePreset; label: string }[] = [
  { value: 'sm', label: 'SM' },
  { value: 'md', label: 'MD' },
  { value: 'lg', label: 'LG' },
];

function isStateDirty(current: CustomizationState, defaults: CustomizationState): boolean {
  const keys = new Set([
    ...Object.keys(current),
    ...Object.keys(defaults),
  ]) as Set<keyof CustomizationState>;
  for (const key of keys) {
    if (current[key] !== defaults[key]) return true;
  }
  return false;
}

export function CustomizationPanel({
  component,
  settings,
  defaults,
  onUpdate,
  onReset,
}: CustomizationPanelProps) {
  const isDirty = isStateDirty(settings, defaults);
  const isLive = component?.status === 'implemented';
  const isCursor = component?.category === 'cursor-effects';
  const isLiveData = isLive && !isCursor;
  const kind = component?.previewKind;

  return (
    <aside
      className="prism-scrollbar flex max-h-[560px] flex-col overflow-y-auto rounded-2xl border p-5"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      aria-label="Component customization panel"
    >
      <div
        className="flex items-center justify-between border-b pb-4"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4"
            style={{ color: 'var(--accent-violet)' }}
          />
          <h2
            className="text-sm font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Customization
          </h2>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!isDirty}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div className="mt-5 space-y-5">
        {/* === COMPONENT-SPECIFIC LIVE CONTROLS === */}

        {/* Animated Number Counter & Counting Number Animation: Start / Target */}
        {isLive && (kind === 'counter' || kind === 'counting') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prism-start-value"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Start Value
              </label>
              <input
                id="prism-start-value"
                type="number"
                value={settings.startValue ?? 0}
                onChange={(e) =>
                  onUpdate({ startValue: Number(e.target.value) || 0 })
                }
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="prism-target-value"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Target Value
              </label>
              <input
                id="prism-target-value"
                type="number"
                value={settings.targetValue ?? 10000}
                onChange={(e) =>
                  onUpdate({ targetValue: Number(e.target.value) || 0 })
                }
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        )}

        {/* Counting Number Animation: Direction, Step, Interval */}
        {isLive && kind === 'counting' && (
          <>
            <div>
              <span
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Counting Direction
              </span>
              <div
                className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-1"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                }}
                role="group"
                aria-label="Select counting direction"
              >
                {(['up', 'down'] as CountingDirection[]).map((dir) => {
                  const active = (settings.direction ?? 'up') === dir;
                  return (
                    <button
                      key={dir}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdate({ direction: dir })}
                      className="h-8 cursor-pointer rounded-lg text-xs font-semibold capitalize transition-all"
                      style={{
                        backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                        boxShadow: active ? 'var(--shadow-xs)' : 'none',
                      }}
                    >
                      {dir === 'up' ? '↑ Upward' : '↓ Downward'}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="prism-step"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Step Increment
                </label>
                <input
                  id="prism-step"
                  type="number"
                  min={0.1}
                  step={1}
                  value={settings.step ?? 25}
                  onChange={(e) =>
                    onUpdate({ step: Math.max(0.1, Number(e.target.value) || 1) })
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label
                  htmlFor="prism-interval-ms"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Interval (ms)
                </label>
                <input
                  id="prism-interval-ms"
                  type="number"
                  min={20}
                  max={2000}
                  step={10}
                  value={settings.intervalMs ?? 90}
                  onChange={(e) =>
                    onUpdate({
                      intervalMs: Math.max(20, Number(e.target.value) || 90),
                    })
                  }
                  className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          </>
        )}

        {/* Prefix & Suffix (counter & counting) */}
        {isLive && (kind === 'counter' || kind === 'counting') && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prism-prefix"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Prefix
              </label>
              <input
                id="prism-prefix"
                type="text"
                maxLength={6}
                placeholder="e.g. $"
                value={settings.prefix ?? ''}
                onChange={(e) => onUpdate({ prefix: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="prism-suffix"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Suffix
              </label>
              <input
                id="prism-suffix"
                type="text"
                maxLength={6}
                placeholder="e.g. +"
                value={settings.suffix ?? ''}
                onChange={(e) => onUpdate({ suffix: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>
        )}

        {/* Percentage Slider (percentage, circular-progress, linear-progress) */}
        {isLive &&
          (kind === 'percentage' ||
            kind === 'circular-progress' ||
            kind === 'linear-progress') && (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="prism-percentage"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Target Percentage
                </label>
                <span
                  className="rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--accent-violet)',
                  }}
                >
                  {settings.percentage ?? 85}%
                </span>
              </div>
              <input
                id="prism-percentage"
                type="range"
                min={0}
                max={100}
                step={(settings.decimals ?? 0) > 0 ? 0.5 : 1}
                value={settings.percentage ?? 85}
                onChange={(e) =>
                  onUpdate({ percentage: Number(e.target.value) })
                }
                className="prism-slider mt-2.5"
              />
            </div>
          )}

        {/* Decimals & Grouping (Phase 2 counters + ticker) */}
        {isLiveData &&
          (kind === 'counter' ||
            kind === 'counting' ||
            kind === 'percentage' ||
            kind === 'circular-progress' ||
            kind === 'linear-progress' ||
            kind === 'ticker') && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1">
              <label
                htmlFor="prism-decimals"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Decimal Places
              </label>
              <select
                id="prism-decimals"
                value={settings.decimals ?? 0}
                onChange={(e) => onUpdate({ decimals: Number(e.target.value) })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              >
                <option value={0}>0 (Integer)</option>
                <option value={1}>1 (e.g. 85.5)</option>
                <option value={2}>2 (e.g. 85.50)</option>
              </select>
            </div>

            {(kind === 'counter' || kind === 'counting' || kind === 'ticker') && (
              <label className="mt-5 flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={settings.useGrouping ?? true}
                  onChange={(e) => onUpdate({ useGrouping: e.target.checked })}
                  className="h-4 w-4 accent-[var(--accent-violet)]"
                />
                Commas
              </label>
            )}
          </div>
        )}

        {/* Circular Progress specific controls */}
        {isLive && kind === 'circular-progress' && (
          <>
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="prism-circle-size"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Circle Size
                </label>
                <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                  {settings.componentSize ?? 180}px
                </span>
              </div>
              <input
                id="prism-circle-size"
                type="range"
                min={104}
                max={260}
                step={4}
                value={settings.componentSize ?? 180}
                onChange={(e) =>
                  onUpdate({ componentSize: Number(e.target.value) })
                }
                className="prism-slider mt-2.5"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="prism-stroke-width"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Stroke Width
                </label>
                <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                  {settings.strokeWidth ?? 12}px
                </span>
              </div>
              <input
                id="prism-stroke-width"
                type="range"
                min={4}
                max={24}
                step={1}
                value={settings.strokeWidth ?? 12}
                onChange={(e) =>
                  onUpdate({ strokeWidth: Number(e.target.value) })
                }
                className="prism-slider mt-2.5"
              />
            </div>

            <div>
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Stroke Cap
              </span>
              <div
                className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-1"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                }}
                role="group"
                aria-label="Select stroke cap"
              >
                {(
                  [
                    { value: 'round', label: 'Rounded' },
                    { value: 'butt', label: 'Square' },
                  ] as { value: StrokeCapPreset; label: string }[]
                ).map((opt) => {
                  const active = (settings.strokeCap ?? 'round') === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdate({ strokeCap: opt.value })}
                      className="h-8 cursor-pointer rounded-lg text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                        boxShadow: active ? 'var(--shadow-xs)' : 'none',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="prism-center-text"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Center Label (Optional)
              </label>
              <input
                id="prism-center-text"
                type="text"
                maxLength={24}
                placeholder="e.g. Completed"
                value={settings.centerText ?? ''}
                onChange={(e) => onUpdate({ centerText: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={settings.showPercentage ?? true}
                onChange={(e) => onUpdate({ showPercentage: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-violet)]"
              />
              Show center percentage
            </label>
          </>
        )}

        {/* Linear Progress Bar specific controls */}
        {isLive && kind === 'linear-progress' && (
          <>
            <div>
              <label
                htmlFor="prism-bar-title"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Title (Optional)
              </label>
              <input
                id="prism-bar-title"
                type="text"
                maxLength={40}
                placeholder="e.g. Upload Progress"
                value={settings.title ?? ''}
                onChange={(e) => onUpdate({ title: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-default)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="prism-bar-height"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Bar Height
                </label>
                <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                  {settings.barHeight ?? 14}px
                </span>
              </div>
              <input
                id="prism-bar-height"
                type="range"
                min={6}
                max={36}
                step={2}
                value={settings.barHeight ?? 14}
                onChange={(e) =>
                  onUpdate({ barHeight: Number(e.target.value) })
                }
                className="prism-slider mt-2.5"
              />
            </div>

            <div>
              <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Corner Style
              </span>
              <div
                className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-1"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-subtle)',
                }}
                role="group"
                aria-label="Select bar style"
              >
                {(
                  [
                    { value: 'rounded', label: 'Rounded' },
                    { value: 'square', label: 'Square' },
                  ] as { value: BarStylePreset; label: string }[]
                ).map((opt) => {
                  const active = (settings.barStyle ?? 'rounded') === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdate({ barStyle: opt.value })}
                      className="h-8 cursor-pointer rounded-lg text-xs font-semibold transition-all"
                      style={{
                        backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                        boxShadow: active ? 'var(--shadow-xs)' : 'none',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={settings.showPercentage ?? true}
                onChange={(e) => onUpdate({ showPercentage: e.target.checked })}
                className="h-4 w-4 accent-[var(--accent-violet)]"
              />
              Show percentage label
            </label>
          </>
        )}

        {/* Phase 3 component-specific controls (#6–#12) */}
        {isLiveData && component && (
          <Phase3Controls component={component} settings={settings} onUpdate={onUpdate} />
        )}

        {/* Phase 4 Cursor Effect-specific controls */}
        {isLive && isCursor && component && (
          <CursorControls component={component} settings={settings} onUpdate={onUpdate} />
        )}

        {/* Font Size control (counter, counting, percentage, circular-progress, statistics, ticker) */}
        {isLive &&
          (kind === 'counter' ||
            kind === 'counting' ||
            kind === 'percentage' ||
            kind === 'circular-progress' ||
            kind === 'statistics' ||
            kind === 'ticker') && (
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="prism-font-size"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Font Size
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {settings.fontSize ?? 44}px
              </span>
            </div>
            <input
              id="prism-font-size"
              type="range"
              min={20}
              max={76}
              step={2}
              value={settings.fontSize ?? 44}
              onChange={(e) => onUpdate({ fontSize: Number(e.target.value) })}
              className="prism-slider mt-2.5"
            />
          </div>
        )}

        {/* Primary Color */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="prism-primary-color"
              className="text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              {kind === 'circular-progress' || kind === 'linear-progress'
                ? 'Progress Color'
                : 'Primary Color'}
            </label>
            <span
              className="font-mono text-[11px] uppercase"
              style={{ color: 'var(--text-subtle)' }}
            >
              {settings.primaryColor}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-2">
            <input
              id="prism-primary-color"
              type="color"
              value={settings.primaryColor}
              onChange={(e) => onUpdate({ primaryColor: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded-md border bg-transparent p-0.5"
              style={{ borderColor: 'var(--border-default)' }}
              aria-label="Pick primary color"
            />
            <div className="flex flex-wrap gap-1.5">
              {COLOR_SWATCHES.map((swatch) => {
                const active =
                  settings.primaryColor.toLowerCase() === swatch.toLowerCase();
                return (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => onUpdate({ primaryColor: swatch })}
                    aria-label={`Set primary color to ${swatch}`}
                    className="h-6 w-6 cursor-pointer rounded-full border transition-transform hover:scale-110"
                    style={{
                      backgroundColor: swatch,
                      borderColor: active ? 'var(--text-primary)' : 'transparent',
                      boxShadow: active ? '0 0 0 2px var(--bg-card) inset' : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Secondary Color */}
        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="prism-secondary-color"
              className="text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              Secondary Color
            </label>
            <span
              className="font-mono text-[11px] uppercase"
              style={{ color: 'var(--text-subtle)' }}
            >
              {settings.secondaryColor}
            </span>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <input
              id="prism-secondary-color"
              type="color"
              value={settings.secondaryColor}
              onChange={(e) => onUpdate({ secondaryColor: e.target.value })}
              className="h-8 w-10 cursor-pointer rounded-md border bg-transparent p-0.5"
              style={{ borderColor: 'var(--border-default)' }}
              aria-label="Pick secondary color"
            />
            <div
              className="h-8 flex-1 rounded-lg border"
              style={{
                borderColor: 'var(--border-subtle)',
                background: `linear-gradient(90deg, ${settings.primaryColor}, ${settings.secondaryColor})`,
              }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Track / Background Color */}
        {isLive &&
          (kind === 'percentage' ||
            kind === 'circular-progress' ||
            kind === 'linear-progress' ||
            kind === 'progress-ring') && (
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="prism-track-color"
                  className="text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Track Color
                </label>
                <span className="font-mono text-[11px] uppercase" style={{ color: 'var(--text-subtle)' }}>
                  {settings.trackColor ?? '#e2e5ec'}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2.5">
                <input
                  id="prism-track-color"
                  type="color"
                  value={settings.trackColor ?? '#e2e5ec'}
                  onChange={(e) => onUpdate({ trackColor: e.target.value })}
                  className="h-8 w-10 cursor-pointer rounded-md border bg-transparent p-0.5"
                  style={{ borderColor: 'var(--border-default)' }}
                  aria-label="Pick track background color"
                />
                <div
                  className="h-8 flex-1 rounded-lg border"
                  style={{
                    backgroundColor: settings.trackColor ?? '#e2e5ec',
                    borderColor: 'var(--border-default)',
                  }}
                />
              </div>
            </div>
          )}

        {/* Phase 1 Size Preset (non-implemented blueprint components only) */}
        {!isLive && (
          <div>
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              Size Preset
            </span>
            <div
              className="mt-2.5 grid grid-cols-3 gap-1.5 rounded-xl border p-1"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-subtle)',
              }}
              role="group"
              aria-label="Select size preset"
            >
              {SIZE_OPTIONS.map((opt) => {
                const active = settings.size === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onUpdate({ size: opt.value })}
                    aria-pressed={active}
                    className="h-8 cursor-pointer rounded-lg text-xs font-semibold transition-all"
                    style={{
                      backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      boxShadow: active ? 'var(--shadow-xs)' : 'none',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Animation Duration & Easing (all rAF-based data components + Phase 1 blueprints) */}
        {!isCursor && (!isLive || (kind !== 'counting' && kind !== 'live-display')) && (
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="prism-speed-range"
                className="text-xs font-semibold"
                style={{ color: 'var(--text-secondary)' }}
              >
                Animation Duration
              </label>
              <span
                className="rounded-md px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  color: 'var(--accent-violet)',
                }}
              >
                {settings.speedMs} ms
              </span>
            </div>

            <input
              id="prism-speed-range"
              type="range"
              min={200}
              max={3000}
              step={100}
              value={settings.speedMs}
              onChange={(e) => onUpdate({ speedMs: Number(e.target.value) })}
              className="prism-slider mt-3"
            />

            <div
              className="mt-1.5 flex justify-between text-[10px] font-medium"
              style={{ color: 'var(--text-subtle)' }}
            >
              <span>Fast (200ms)</span>
              <span>Smooth</span>
              <span>Slow (3000ms)</span>
            </div>
          </div>
        )}

        {/* Easing Preset (live rAF data components) */}
        {isLiveData && kind !== 'counting' && kind !== 'live-display' && (
          <div>
            <label
              htmlFor="prism-easing"
              className="text-xs font-semibold"
              style={{ color: 'var(--text-secondary)' }}
            >
              Animation Easing
            </label>
            <select
              id="prism-easing"
              value={settings.easing ?? 'easeOutCubic'}
              onChange={(e) =>
                onUpdate({ easing: e.target.value as EasingPreset })
              }
              className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
              }}
            >
              {EASING_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div
          className="rounded-xl border p-3.5 text-[11px] leading-relaxed"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-muted)',
          }}
        >
          {isLive
            ? 'Every control updates both the live animated preview and the complete generated React & HTML source code in real time.'
            : 'Changes update the preview blueprint and the generated starter code in real time for both React and HTML export formats.'}
        </div>
      </div>
    </aside>
  );
}
