import { MousePointer2, Smartphone } from 'lucide-react';
import type { ComponentItem, CustomizationState } from '../../../types/component';
import {
  CircleFollowingCursorLive,
  CursorTrailLive,
  CustomCursorLive,
  MagneticCursorLive,
  SmoothFollowingCursorLive,
  SpotlightCursorLive,
} from './CursorEffectsPart1';
import {
  CursorGlowEffectLive,
  CursorImageEffectLive,
  CursorScaleOnHoverLive,
  InteractiveHoverCursorLive,
  ParticleCursorTrailLive,
  TextFollowingCursorLive,
} from './CursorEffectsPart2';
import { usePointerCapabilities } from './usePointerStage';

interface LiveCursorPreviewProps {
  component: ComponentItem;
  settings: CustomizationState;
}

export function LiveCursorPreview({ component, settings }: LiveCursorPreviewProps) {
  const { isTouchOnly, reducedMotion } = usePointerCapabilities();
  const primaryColor = settings.primaryColor;
  const secondaryColor = settings.secondaryColor;
  const effectOpacity = settings.effectOpacity ?? 0.92;

  return (
    <div className="flex h-full flex-col">
      <div className="prism-preview-grid relative flex min-h-[320px] flex-1 items-center justify-center sm:min-h-[380px]">
        {isTouchOnly || reducedMotion ? (
          <div
            className="m-6 max-w-sm rounded-2xl border p-6 text-center"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
            }}
          >
            <Smartphone
              className="mx-auto h-7 w-7"
              style={{ color: primaryColor }}
            />
            <p className="mt-3 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              {isTouchOnly ? 'Pointer device required' : 'Reduced motion enabled'}
            </p>
            <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
              {isTouchOnly
                ? 'Cursor effects are gracefully disabled on touch-only screens to keep navigation effortless. Open this page on a desktop browser to test live pointer movement.'
                : 'Your system prefers reduced motion, so dynamic cursor animations are paused for comfort. All exported source code respects this preference automatically.'}
            </p>
          </div>
        ) : (
          <>
            {component.previewKind === 'custom-cursor' && (
              <CustomCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                cursorSize={settings.cursorSize ?? 22}
                cursorShape={settings.cursorShape ?? 'circle'}
                followSmoothing={settings.followSmoothing ?? 0.24}
                hoverScale={settings.hoverScale ?? 1.9}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'magnetic-cursor' && (
              <MagneticCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                magneticStrength={settings.magneticStrength ?? 0.42}
                interactionRadius={settings.interactionRadius ?? 130}
                followSmoothing={settings.followSmoothing ?? 0.18}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'cursor-trail' && (
              <CursorTrailLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                trailLength={settings.trailLength ?? 12}
                cursorSize={settings.cursorSize ?? 16}
                followSmoothing={settings.followSmoothing ?? 0.34}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'spotlight-cursor' && (
              <SpotlightCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                spotlightRadius={settings.spotlightRadius ?? 220}
                spotlightBlur={settings.spotlightBlur ?? 32}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'circle-follow' && (
              <CircleFollowingCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                cursorSize={settings.cursorSize ?? 38}
                followSmoothing={settings.followSmoothing ?? 0.16}
                strokeWidth={settings.strokeWidth ?? 2}
                hoverScale={settings.hoverScale ?? 1.65}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'smooth-follow' && (
              <SmoothFollowingCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                cursorSize={settings.cursorSize ?? 26}
                cursorShape={settings.cursorShape ?? 'circle'}
                followSmoothing={settings.followSmoothing ?? 0.12}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'cursor-glow' && (
              <CursorGlowEffectLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                spotlightRadius={settings.spotlightRadius ?? 190}
                spotlightBlur={settings.spotlightBlur ?? 48}
                followSmoothing={settings.followSmoothing ?? 0.14}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'text-follow' && (
              <TextFollowingCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                cursorLabel={settings.cursorLabel ?? 'Explore'}
                followSmoothing={settings.followSmoothing ?? 0.2}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'cursor-scale' && (
              <CursorScaleOnHoverLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                cursorSize={settings.cursorSize ?? 22}
                hoverScale={settings.hoverScale ?? 2.6}
                followSmoothing={settings.followSmoothing ?? 0.2}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'cursor-image' && (
              <CursorImageEffectLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                followSmoothing={settings.followSmoothing ?? 0.16}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'particle-trail' && (
              <ParticleCursorTrailLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                particleCount={settings.particleCount ?? 22}
                particleSize={settings.particleSize ?? 6}
                effectOpacity={effectOpacity}
              />
            )}

            {component.previewKind === 'interactive-hover' && (
              <InteractiveHoverCursorLive
                primaryColor={primaryColor}
                secondaryColor={secondaryColor}
                cursorSize={settings.cursorSize ?? 32}
                followSmoothing={settings.followSmoothing ?? 0.22}
                effectOpacity={effectOpacity}
              />
            )}
          </>
        )}
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 text-xs"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-muted)',
        }}
      >
        <span className="inline-flex items-center gap-1.5 font-medium">
          <MousePointer2 className="h-3.5 w-3.5" style={{ color: primaryColor }} />
          Move your cursor inside the preview area to test this effect.
        </span>
        <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
          Scoped to preview container
        </span>
      </div>
    </div>
  );
}
