import { MousePointer2, Sparkles } from 'lucide-react';
import type { ComponentItem, CustomizationState } from '../../types/component';

interface CursorBlueprintPreviewProps {
  component: ComponentItem;
  settings?: CustomizationState;
  compact?: boolean;
}

const SCALE_MAP = {
  sm: 0.88,
  md: 1,
  lg: 1.14,
} as const;

export function CursorBlueprintPreview({
  component,
  settings,
  compact = false,
}: CursorBlueprintPreviewProps) {
  const config = settings ?? component.defaults;
  const primary = config.primaryColor;
  const secondary = config.secondaryColor;
  const scale = compact ? 1 : SCALE_MAP[config.size];

  return (
    <div
      className="relative flex h-full w-full items-center justify-center transition-transform"
      style={{
        transform: `scale(${scale})`,
        transitionDuration: `${Math.min(Math.max(config.speedMs, 150), 900)}ms`,
      }}
      aria-label={`${component.name} visual blueprint`}
    >
      {component.previewKind === 'custom-cursor' && (
        <div className="relative flex items-center justify-center">
          <div
            className="h-14 w-14 rounded-full border-2 border-dashed"
            style={{ borderColor: primary, opacity: 0.35 }}
          />
          <MousePointer2
            className="absolute h-7 w-7"
            style={{ color: primary, fill: primary }}
          />
        </div>
      )}

      {component.previewKind === 'magnetic-cursor' && (
        <div className="relative flex items-center justify-center">
          <div
            className="flex items-center justify-center rounded-full border border-dashed p-5"
            style={{ borderColor: `${primary}66` }}
          >
            <div
              className="rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-sm"
              style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
            >
              Hover Target
            </div>
          </div>
          <MousePointer2
            className="absolute -bottom-1 right-2 h-5 w-5"
            style={{ color: 'var(--text-primary)', fill: 'var(--bg-card)' }}
          />
        </div>
      )}

      {component.previewKind === 'cursor-trail' && (
        <div className="relative flex h-20 w-44 items-center justify-center">
          {[0, 1, 2, 3, 4].map((idx) => (
            <span
              key={idx}
              className="absolute rounded-full"
              style={{
                width: `${8 + idx * 4}px`,
                height: `${8 + idx * 4}px`,
                left: `${22 + idx * 28}px`,
                top: `${54 - idx * 8}px`,
                backgroundColor: idx % 2 === 0 ? primary : secondary,
                opacity: 0.18 + idx * 0.18,
              }}
            />
          ))}
        </div>
      )}

      {component.previewKind === 'spotlight-cursor' && (
        <div
          className="relative flex h-24 w-44 items-center justify-center overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
          }}
        >
          <div
            className="h-28 w-28 rounded-full blur-2xl"
            style={{ background: primary, opacity: 0.34 }}
          />
          <span
            className="absolute rounded-full border px-2.5 py-1 text-[10px] font-medium"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-secondary)',
            }}
          >
            Radial Mask
          </span>
        </div>
      )}

      {component.previewKind === 'circle-follow' && (
        <div className="relative flex items-center justify-center">
          <div
            className={`${compact ? 'h-14 w-14' : 'h-20 w-20'} flex items-center justify-center rounded-full border-2`}
            style={{ borderColor: primary }}
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: secondary }}
            />
          </div>
        </div>
      )}

      {component.previewKind === 'smooth-follow' && (
        <div className="flex items-center gap-4">
          <span
            className="h-3.5 w-3.5 rounded-full"
            style={{ backgroundColor: 'var(--text-primary)' }}
          />
          <div className="h-px w-10 border-t border-dashed" style={{ borderColor: primary }} />
          <span
            className="h-9 w-9 rounded-full border-2"
            style={{ borderColor: primary, backgroundColor: `${primary}18` }}
          />
        </div>
      )}

      {component.previewKind === 'cursor-glow' && (
        <div className="relative flex items-center justify-center">
          <div
            className="h-24 w-24 rounded-full blur-xl"
            style={{
              background: `radial-gradient(circle, ${primary}88 0%, ${secondary}33 55%, transparent 75%)`,
            }}
          />
          <span
            className="absolute h-3 w-3 rounded-full"
            style={{ backgroundColor: primary }}
          />
        </div>
      )}

      {component.previewKind === 'text-follow' && (
        <div className="relative flex items-center gap-2">
          <MousePointer2
            className="h-5 w-5"
            style={{ color: 'var(--text-primary)', fill: 'var(--text-primary)' }}
          />
          <span
            className="rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm"
            style={{ background: `linear-gradient(135deg, ${primary}, ${secondary})` }}
          >
            View Details
          </span>
        </div>
      )}

      {component.previewKind === 'cursor-scale' && (
        <div className="flex items-center gap-3">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: 'var(--text-subtle)' }}
          />
          <span className="text-xs" style={{ color: 'var(--text-subtle)' }}>
            →
          </span>
          <span
            className="flex h-12 w-12 items-center justify-center rounded-full border-2 text-[10px] font-semibold"
            style={{
              borderColor: primary,
              backgroundColor: `${primary}14`,
              color: primary,
            }}
          >
            2.4×
          </span>
        </div>
      )}

      {component.previewKind === 'cursor-image' && (
        <div className="relative flex items-center gap-2">
          <div className="space-y-1.5">
            <div className="h-1.5 w-16 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
            <div className="h-1.5 w-12 rounded-full" style={{ backgroundColor: 'var(--border-default)' }} />
            <div className="h-1.5 w-14 rounded-full" style={{ backgroundColor: 'var(--border-default)' }} />
          </div>
          <div
            className="-mt-3 flex h-16 w-20 -rotate-3 flex-col items-center justify-center rounded-lg border p-2 shadow-sm"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: primary,
            }}
          >
            <div
              className="h-7 w-full rounded"
              style={{ background: `linear-gradient(135deg, ${primary}33, ${secondary}55)` }}
            />
            <div className="mt-1.5 h-1.5 w-10 rounded-full" style={{ backgroundColor: 'var(--border-default)' }} />
          </div>
        </div>
      )}

      {component.previewKind === 'particle-trail' && (
        <div className="relative flex h-20 w-40 items-center justify-center">
          <Sparkles className="h-8 w-8" style={{ color: primary }} />
          {[
            { top: '12px', left: '26px', size: 6, color: secondary },
            { top: '52px', left: '34px', size: 5, color: primary },
            { top: '18px', right: '24px', size: 7, color: primary },
            { bottom: '12px', right: '32px', size: 5, color: secondary },
            { top: '42px', right: '14px', size: 4, color: primary },
          ].map((dot, i) => (
            <span
              key={i}
              className="absolute rounded-full"
              style={{
                width: `${dot.size}px`,
                height: `${dot.size}px`,
                top: dot.top,
                bottom: dot.bottom,
                left: dot.left,
                right: dot.right,
                backgroundColor: dot.color,
                opacity: 0.7,
              }}
            />
          ))}
        </div>
      )}

      {component.previewKind === 'interactive-hover' && (
        <div className="flex items-center gap-2">
          {['Idle', 'Drag', 'Open'].map((state, idx) => (
            <span
              key={state}
              className="rounded-full border px-2.5 py-1 text-[10px] font-semibold"
              style={{
                backgroundColor: idx === 2 ? primary : 'var(--bg-card)',
                borderColor: idx === 2 ? primary : 'var(--border-default)',
                color: idx === 2 ? '#ffffff' : 'var(--text-secondary)',
              }}
            >
              {state}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
