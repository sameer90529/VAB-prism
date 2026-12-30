import type {
  ChartOrientation,
  ComponentItem,
  CustomizationState,
  RevealDirection,
  StrokeCapPreset,
} from '../../types/component';

interface Phase3ControlsProps {
  component: ComponentItem;
  settings: CustomizationState;
  onUpdate: (patch: Partial<CustomizationState>) => void;
}

export function Phase3Controls({
  component,
  settings,
  onUpdate,
}: Phase3ControlsProps) {
  const kind = component.previewKind;

  return (
    <>
      {/* Animated Statistics & Animated Data Cards: Columns */}
      {(kind === 'statistics' || kind === 'data-cards') && (
        <div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Columns
          </span>
          <div
            className={`mt-2 grid gap-1.5 rounded-xl border p-1 ${kind === 'statistics' ? 'grid-cols-3' : 'grid-cols-2'}`}
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
            role="group"
            aria-label="Select column count"
          >
            {(kind === 'statistics' ? ([2, 3, 4] as const) : ([2, 3] as const)).map((col) => {
              const active = (settings.columns ?? (kind === 'statistics' ? 3 : 2)) === col;
              return (
                <button
                  key={col}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ columns: col })}
                  className="h-8 cursor-pointer rounded-lg text-xs font-semibold transition-all"
                  style={{
                    backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    boxShadow: active ? 'var(--shadow-xs)' : 'none',
                  }}
                >
                  {col} Col
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Stagger Delay (statistics, reveal, progress-ring) */}
      {(kind === 'statistics' || kind === 'reveal' || kind === 'progress-ring') && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="prism-stagger" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Stagger Delay
            </label>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
              {settings.staggerMs ?? 140} ms
            </span>
          </div>
          <input
            id="prism-stagger"
            type="range"
            min={0}
            max={400}
            step={20}
            value={settings.staggerMs ?? 140}
            onChange={(e) => onUpdate({ staggerMs: Number(e.target.value) })}
            className="prism-slider mt-2"
          />
        </div>
      )}

      {/* Number Ticker Target, Prefix, Suffix, Decimals */}
      {kind === 'ticker' && (
        <>
          <div>
            <label htmlFor="prism-ticker-target" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Target Number
            </label>
            <input
              id="prism-ticker-target"
              type="number"
              value={settings.targetValue ?? 14829}
              onChange={(e) => onUpdate({ targetValue: Number(e.target.value) || 0 })}
              className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prism-ticker-prefix" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Prefix
              </label>
              <input
                id="prism-ticker-prefix"
                type="text"
                maxLength={5}
                value={settings.prefix ?? ''}
                onChange={(e) => onUpdate({ prefix: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
              />
            </div>
            <div>
              <label htmlFor="prism-ticker-suffix" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Suffix
              </label>
              <input
                id="prism-ticker-suffix"
                type="text"
                maxLength={5}
                value={settings.suffix ?? ''}
                onChange={(e) => onUpdate({ suffix: e.target.value })}
                className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
                style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
              />
            </div>
          </div>
        </>
      )}

      {/* Data Reveal Direction */}
      {kind === 'reveal' && (
        <div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Reveal Direction
          </span>
          <div
            className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border p-1"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
            role="group"
            aria-label="Select reveal direction"
          >
            {(['up', 'down', 'left'] as RevealDirection[]).map((dir) => {
              const active = (settings.revealDirection ?? 'up') === dir;
              return (
                <button
                  key={dir}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ revealDirection: dir })}
                  className="h-8 cursor-pointer rounded-lg text-xs font-semibold capitalize transition-all"
                  style={{
                    backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    boxShadow: active ? 'var(--shadow-xs)' : 'none',
                  }}
                >
                  {dir}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Interactive Bar Chart Controls */}
      {kind === 'bar-chart' && (
        <>
          <div>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Orientation
            </span>
            <div
              className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-1"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
              role="group"
              aria-label="Select chart orientation"
            >
              {(['vertical', 'horizontal'] as ChartOrientation[]).map((orient) => {
                const active = (settings.chartOrientation ?? 'vertical') === orient;
                return (
                  <button
                    key={orient}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdate({ chartOrientation: orient })}
                    className="h-8 cursor-pointer rounded-lg text-xs font-semibold capitalize transition-all"
                    style={{
                      backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      boxShadow: active ? 'var(--shadow-xs)' : 'none',
                    }}
                  >
                    {orient}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="prism-max-value" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Max Axis Value
            </label>
            <input
              id="prism-max-value"
              type="number"
              min={10}
              value={settings.maxValue ?? 100}
              onChange={(e) => onUpdate({ maxValue: Math.max(10, Number(e.target.value) || 100) })}
              className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none"
              style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
            />
          </div>

          {/* Editable bar values */}
          <div>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Bar Values
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(settings.barData ?? []).map((bar, idx) => (
                <div key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label={`Bar ${idx + 1} label`}
                    value={bar.label}
                    onChange={(e) => {
                      const next = (settings.barData ?? []).map((b, i) =>
                        i === idx ? { ...b, label: e.target.value } : b
                      );
                      onUpdate({ barData: next });
                    }}
                    className="h-8 w-14 rounded-md border px-1.5 text-[11px] outline-none"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                  />
                  <input
                    type="number"
                    aria-label={`Bar ${idx + 1} value`}
                    min={0}
                    value={bar.value}
                    onChange={(e) => {
                      const next = (settings.barData ?? []).map((b, i) =>
                        i === idx ? { ...b, value: Math.max(0, Number(e.target.value) || 0) } : b
                      );
                      onUpdate({ barData: next });
                    }}
                    className="h-8 min-w-0 flex-1 rounded-md border px-1.5 font-mono text-[11px] tabular-nums outline-none"
                    style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showValues ?? true} onChange={(e) => onUpdate({ showValues: e.target.checked })} className="accent-[var(--accent-violet)]" />
              Values
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showLabels ?? true} onChange={(e) => onUpdate({ showLabels: e.target.checked })} className="accent-[var(--accent-violet)]" />
              Labels
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showGrid ?? true} onChange={(e) => onUpdate({ showGrid: e.target.checked })} className="accent-[var(--accent-violet)]" />
              Grid
            </label>
          </div>
        </>
      )}

      {/* Editable KPI Stat Values (statistics & reveal) */}
      {(kind === 'statistics' || kind === 'reveal') && (
        <div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Metric Values
          </span>
          <div className="mt-2 space-y-2">
            {(settings.statItems ?? []).map((item, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_84px] gap-1.5">
                <input
                  type="text"
                  aria-label={`Metric ${idx + 1} label`}
                  value={item.label}
                  onChange={(e) => {
                    const next = (settings.statItems ?? []).map((it, i) =>
                      i === idx ? { ...it, label: e.target.value } : it
                    );
                    onUpdate({ statItems: next });
                  }}
                  className="h-8 rounded-md border px-2 text-[11px] outline-none"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  aria-label={`Metric ${idx + 1} value`}
                  value={item.value}
                  onChange={(e) => {
                    const next = (settings.statItems ?? []).map((it, i) =>
                      i === idx ? { ...it, value: Number(e.target.value) || 0 } : it
                    );
                    onUpdate({ statItems: next });
                  }}
                  className="h-8 rounded-md border px-2 font-mono text-[11px] tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                />
              </div>
            ))}
          </div>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            <input type="checkbox" checked={settings.showLabels ?? true} onChange={(e) => onUpdate({ showLabels: e.target.checked })} className="accent-[var(--accent-violet)]" />
            Show metric labels
          </label>
        </div>
      )}

      {/* Animated Data Cards controls */}
      {kind === 'data-cards' && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-spark-stroke" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Sparkline Width
              </label>
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                {settings.strokeWidth ?? 2}px
              </span>
            </div>
            <input
              id="prism-spark-stroke"
              type="range"
              min={1}
              max={5}
              step={0.5}
              value={settings.strokeWidth ?? 2}
              onChange={(e) => onUpdate({ strokeWidth: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showAreaFill ?? true} onChange={(e) => onUpdate({ showAreaFill: e.target.checked })} className="accent-[var(--accent-violet)]" />
              Area fill
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showPoints ?? true} onChange={(e) => onUpdate({ showPoints: e.target.checked })} className="accent-[var(--accent-violet)]" />
              Data points
            </label>
          </div>
        </>
      )}

      {/* Progress Ring Animation controls */}
      {kind === 'progress-ring' && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-multi-size" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Ring Diameter
              </label>
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                {settings.componentSize ?? 200}px
              </span>
            </div>
            <input id="prism-multi-size" type="range" min={140} max={260} step={4} value={settings.componentSize ?? 200} onChange={(e) => onUpdate({ componentSize: Number(e.target.value) })} className="prism-slider mt-2" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-multi-stroke" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Ring Thickness
              </label>
              <span className="font-mono text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                {settings.strokeWidth ?? 12}px
              </span>
            </div>
            <input id="prism-multi-stroke" type="range" min={6} max={18} step={1} value={settings.strokeWidth ?? 12} onChange={(e) => onUpdate({ strokeWidth: Number(e.target.value) })} className="prism-slider mt-2" />
          </div>
          <div>
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Stroke Cap</span>
            <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}>
              {(['round', 'butt'] as StrokeCapPreset[]).map((cap) => {
                const active = (settings.strokeCap ?? 'round') === cap;
                return (
                  <button
                    key={cap}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onUpdate({ strokeCap: cap })}
                    className="h-8 cursor-pointer rounded-lg text-xs font-semibold"
                    style={{ backgroundColor: active ? 'var(--bg-card)' : 'transparent', color: active ? 'var(--text-primary)' : 'var(--text-muted)' }}
                  >
                    {cap === 'round' ? 'Rounded' : 'Square'}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="space-y-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Ring Values (%)</span>
            {(settings.ringData ?? []).map((ring, idx) => (
              <div key={idx} className="grid grid-cols-[24px_1fr_56px] items-center gap-1.5">
                <input
                  type="color"
                  aria-label={`${ring.label} color`}
                  value={ring.color}
                  onChange={(e) => {
                    const next = (settings.ringData ?? []).map((r, i) => (i === idx ? { ...r, color: e.target.value } : r));
                    onUpdate({ ringData: next });
                  }}
                  className="h-7 w-6 cursor-pointer rounded border bg-transparent"
                  style={{ borderColor: 'var(--border-default)' }}
                />
                <input
                  type="text"
                  aria-label={`Ring ${idx + 1} label`}
                  value={ring.label}
                  onChange={(e) => {
                    const next = (settings.ringData ?? []).map((r, i) => (i === idx ? { ...r, label: e.target.value } : r));
                    onUpdate({ ringData: next });
                  }}
                  className="h-8 rounded-md border px-2 text-[11px] outline-none"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                />
                <input
                  type="number"
                  aria-label={`Ring ${idx + 1} value`}
                  min={0}
                  max={100}
                  value={ring.value}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                    const next = (settings.ringData ?? []).map((r, i) => (i === idx ? { ...r, value: val } : r));
                    onUpdate({ ringData: next });
                  }}
                  className="h-8 rounded-md border px-1.5 font-mono text-[11px] tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                />
              </div>
            ))}
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
            <input type="checkbox" checked={settings.showLabels ?? true} onChange={(e) => onUpdate({ showLabels: e.target.checked })} className="accent-[var(--accent-violet)]" />
            Show legend labels
          </label>
        </>
      )}

      {/* Live Updating Data Display controls */}
      {kind === 'live-display' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prism-live-title" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Title</label>
              <input id="prism-live-title" type="text" maxLength={24} value={settings.title ?? ''} onChange={(e) => onUpdate({ title: e.target.value })} className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label htmlFor="prism-live-unit" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Unit</label>
              <input id="prism-live-unit" type="text" maxLength={12} value={settings.unitLabel ?? ''} onChange={(e) => onUpdate({ unitLabel: e.target.value })} className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="prism-live-base" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Baseline</label>
              <input id="prism-live-base" type="number" min={1} value={settings.baselineValue ?? 1248} onChange={(e) => onUpdate({ baselineValue: Math.max(1, Number(e.target.value) || 1) })} className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
            </div>
            <div>
              <label htmlFor="prism-live-var" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Variance</label>
              <input id="prism-live-var" type="number" min={1} value={settings.variance ?? 85} onChange={(e) => onUpdate({ variance: Math.max(1, Number(e.target.value) || 1) })} className="mt-1.5 h-9 w-full rounded-lg border px-2.5 font-mono text-xs tabular-nums outline-none" style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-live-interval" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>Update Interval</label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>{settings.intervalMs ?? 900}ms</span>
            </div>
            <input id="prism-live-interval" type="range" min={300} max={2500} step={100} value={settings.intervalMs ?? 900} onChange={(e) => onUpdate({ intervalMs: Number(e.target.value) })} className="prism-slider mt-2" />
          </div>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showAreaFill ?? true} onChange={(e) => onUpdate({ showAreaFill: e.target.checked })} className="accent-[var(--accent-violet)]" />
              Area fill
            </label>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={settings.showPoints ?? true} onChange={(e) => onUpdate({ showPoints: e.target.checked })} className="accent-[var(--accent-violet)]" />
              End point
            </label>
          </div>
        </>
      )}
    </>
  );
}
