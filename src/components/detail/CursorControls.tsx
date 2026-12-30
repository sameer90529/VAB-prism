import type {
  ComponentItem,
  CursorShapePreset,
  CustomizationState,
} from '../../types/component';

interface CursorControlsProps {
  component: ComponentItem;
  settings: CustomizationState;
  onUpdate: (patch: Partial<CustomizationState>) => void;
}

export function CursorControls({ component, settings, onUpdate }: CursorControlsProps) {
  const kind = component.previewKind;

  return (
    <>
      {/* Cursor Size */}
      {(kind === 'custom-cursor' ||
        kind === 'cursor-trail' ||
        kind === 'circle-follow' ||
        kind === 'smooth-follow' ||
        kind === 'cursor-scale' ||
        kind === 'interactive-hover') && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="prism-cursor-size" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Cursor Size
            </label>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
              {settings.cursorSize ?? 24}px
            </span>
          </div>
          <input
            id="prism-cursor-size"
            type="range"
            min={10}
            max={64}
            step={2}
            value={settings.cursorSize ?? 24}
            onChange={(e) => onUpdate({ cursorSize: Number(e.target.value) })}
            className="prism-slider mt-2"
          />
        </div>
      )}

      {/* Cursor Shape */}
      {(kind === 'custom-cursor' || kind === 'smooth-follow') && (
        <div>
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Cursor Shape
          </span>
          <div
            className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border p-1"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-subtle)' }}
            role="group"
            aria-label="Select cursor shape"
          >
            {(['circle', 'square', 'diamond', 'ring'] as CursorShapePreset[]).map((shape) => {
              const active = (settings.cursorShape ?? 'circle') === shape;
              return (
                <button
                  key={shape}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdate({ cursorShape: shape })}
                  className="h-8 cursor-pointer rounded-lg text-xs font-semibold capitalize"
                  style={{
                    backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    boxShadow: active ? 'var(--shadow-xs)' : 'none',
                  }}
                >
                  {shape}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Magnetic Controls */}
      {kind === 'magnetic-cursor' && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-mag-strength" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Magnetic Strength
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {Math.round((settings.magneticStrength ?? 0.42) * 100)}%
              </span>
            </div>
            <input
              id="prism-mag-strength"
              type="range"
              min={0.1}
              max={0.85}
              step={0.05}
              value={settings.magneticStrength ?? 0.42}
              onChange={(e) => onUpdate({ magneticStrength: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-mag-radius" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Attraction Radius
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {settings.interactionRadius ?? 130}px
              </span>
            </div>
            <input
              id="prism-mag-radius"
              type="range"
              min={60}
              max={240}
              step={10}
              value={settings.interactionRadius ?? 130}
              onChange={(e) => onUpdate({ interactionRadius: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
        </>
      )}

      {/* Trail Length */}
      {kind === 'cursor-trail' && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="prism-trail-len" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Trail Length
            </label>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
              {settings.trailLength ?? 12} dots
            </span>
          </div>
          <input
            id="prism-trail-len"
            type="range"
            min={4}
            max={24}
            step={1}
            value={settings.trailLength ?? 12}
            onChange={(e) => onUpdate({ trailLength: Number(e.target.value) })}
            className="prism-slider mt-2"
          />
        </div>
      )}

      {/* Spotlight & Glow Controls */}
      {(kind === 'spotlight-cursor' || kind === 'cursor-glow') && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-spot-radius" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                {kind === 'cursor-glow' ? 'Glow Radius' : 'Spotlight Radius'}
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {settings.spotlightRadius ?? 200}px
              </span>
            </div>
            <input
              id="prism-spot-radius"
              type="range"
              min={80}
              max={360}
              step={10}
              value={settings.spotlightRadius ?? 200}
              onChange={(e) => onUpdate({ spotlightRadius: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-spot-blur" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Blur Intensity
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {settings.spotlightBlur ?? 32}px
              </span>
            </div>
            <input
              id="prism-spot-blur"
              type="range"
              min={0}
              max={80}
              step={4}
              value={settings.spotlightBlur ?? 32}
              onChange={(e) => onUpdate({ spotlightBlur: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
        </>
      )}

      {/* Ring Stroke Width */}
      {kind === 'circle-follow' && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="prism-ring-stroke" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Ring Border Width
            </label>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
              {settings.strokeWidth ?? 2}px
            </span>
          </div>
          <input
            id="prism-ring-stroke"
            type="range"
            min={1}
            max={6}
            step={1}
            value={settings.strokeWidth ?? 2}
            onChange={(e) => onUpdate({ strokeWidth: Number(e.target.value) })}
            className="prism-slider mt-2"
          />
        </div>
      )}

      {/* Hover Scale */}
      {(kind === 'custom-cursor' || kind === 'circle-follow' || kind === 'cursor-scale') && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="prism-hover-scale" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Hover Scale
            </label>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
              {(settings.hoverScale ?? 2).toFixed(1)}×
            </span>
          </div>
          <input
            id="prism-hover-scale"
            type="range"
            min={1.2}
            max={4}
            step={0.1}
            value={settings.hoverScale ?? 2}
            onChange={(e) => onUpdate({ hoverScale: Number(e.target.value) })}
            className="prism-slider mt-2"
          />
        </div>
      )}

      {/* Text Follow Label */}
      {kind === 'text-follow' && (
        <div>
          <label htmlFor="prism-cursor-label" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Default Label
          </label>
          <input
            id="prism-cursor-label"
            type="text"
            maxLength={16}
            value={settings.cursorLabel ?? 'Explore'}
            onChange={(e) => onUpdate({ cursorLabel: e.target.value })}
            className="mt-1.5 h-9 w-full rounded-lg border px-2.5 text-xs outline-none"
            style={{ backgroundColor: 'var(--bg-subtle)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
          />
        </div>
      )}

      {/* Particle Trail Controls */}
      {kind === 'particle-trail' && (
        <>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-part-count" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Particle Density
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {settings.particleCount ?? 22}
              </span>
            </div>
            <input
              id="prism-part-count"
              type="range"
              min={6}
              max={40}
              step={2}
              value={settings.particleCount ?? 22}
              onChange={(e) => onUpdate({ particleCount: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="prism-part-size" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                Particle Size
              </label>
              <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                {settings.particleSize ?? 6}px
              </span>
            </div>
            <input
              id="prism-part-size"
              type="range"
              min={2}
              max={14}
              step={1}
              value={settings.particleSize ?? 6}
              onChange={(e) => onUpdate({ particleSize: Number(e.target.value) })}
              className="prism-slider mt-2"
            />
          </div>
        </>
      )}

      {/* Follow Smoothing (all rAF followers) */}
      {kind !== 'spotlight-cursor' && kind !== 'particle-trail' && (
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="prism-smoothing" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
              Follow Smoothing
            </label>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
              {(settings.followSmoothing ?? 0.18).toFixed(2)}
            </span>
          </div>
          <input
            id="prism-smoothing"
            type="range"
            min={0.05}
            max={0.45}
            step={0.01}
            value={settings.followSmoothing ?? 0.18}
            onChange={(e) => onUpdate({ followSmoothing: Number(e.target.value) })}
            className="prism-slider mt-2"
          />
          <div className="mt-1 flex justify-between text-[10px]" style={{ color: 'var(--text-subtle)' }}>
            <span>Floaty</span>
            <span>Snappy</span>
          </div>
        </div>
      )}

      {/* Effect Opacity */}
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="prism-opacity" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            Opacity
          </label>
          <span className="font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
            {Math.round((settings.effectOpacity ?? 0.92) * 100)}%
          </span>
        </div>
        <input
          id="prism-opacity"
          type="range"
          min={0.2}
          max={1}
          step={0.05}
          value={settings.effectOpacity ?? 0.92}
          onChange={(e) => onUpdate({ effectOpacity: Number(e.target.value) })}
          className="prism-slider mt-2"
        />
      </div>
    </>
  );
}
