import { lazy, Suspense } from 'react';
import { Info } from 'lucide-react';
import type { ComponentItem, CustomizationState } from '../../types/component';
import { CursorBlueprintPreview } from '../cursor-effects/CursorBlueprintPreview';
import { DataBlueprintPreview } from '../interactive-data/DataBlueprintPreview';
import { Badge } from '../ui/Badge';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const LiveInteractiveDataPreview = lazy(() =>
  import('../interactive-data/live/LiveInteractiveDataPreview').then((m) => ({
    default: m.LiveInteractiveDataPreview,
  }))
);

const LiveCursorPreview = lazy(() =>
  import('../cursor-effects/live/LiveCursorPreview').then((m) => ({
    default: m.LiveCursorPreview,
  }))
);

interface PreviewContainerProps {
  component: ComponentItem;
  settings: CustomizationState;
  onResetSettings?: () => void;
}

function PreviewLoadingFallback() {
  return (
    <div
      className="prism-preview-grid flex min-h-[320px] flex-1 items-center justify-center p-8"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-2.5">
        <span
          className="h-6 w-6 animate-spin rounded-full border-2 border-t-transparent"
          style={{ borderColor: 'var(--border-strong)', borderTopColor: 'var(--accent-violet)' }}
        />
        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          Loading live preview...
        </span>
      </div>
    </div>
  );
}

export function PreviewContainer({
  component,
  settings,
  onResetSettings,
}: PreviewContainerProps) {
  const isLive = component.status === 'implemented';

  return (
    <div
      className="flex h-full flex-col overflow-hidden rounded-2xl border"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: settings.primaryColor }}
          />
          <span
            className="text-xs font-semibold"
            style={{ color: 'var(--text-secondary)' }}
          >
            {isLive ? 'Live Interactive Preview' : 'Preview Stage (Blueprint)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isLive && <Badge variant="neutral">Size: {settings.size.toUpperCase()}</Badge>}
          <Badge variant="neutral">
            {component.category === 'cursor-effects'
              ? 'Pointer Scoped'
              : component.previewKind === 'counting'
                ? `${settings.intervalMs ?? 90}ms / step`
                : component.previewKind === 'live-display'
                  ? `${settings.intervalMs ?? 900}ms stream`
                  : `${settings.speedMs}ms`}
          </Badge>
          {isLive ? (
            <Badge variant="ready">Live</Badge>
          ) : (
            <Badge variant="planned">Blueprint</Badge>
          )}
        </div>
      </div>

      {isLive ? (
        <ErrorBoundary compact fallbackTitle="Preview encountered an error">
          <Suspense fallback={<PreviewLoadingFallback />}>
            {component.category === 'cursor-effects' ? (
              <LiveCursorPreview component={component} settings={settings} />
            ) : (
              <LiveInteractiveDataPreview
                component={component}
                settings={settings}
                onResetSettings={onResetSettings ?? (() => undefined)}
              />
            )}
          </Suspense>
        </ErrorBoundary>
      ) : (
        <>
          <div className="prism-preview-grid relative flex min-h-[300px] flex-1 items-center justify-center p-8 sm:min-h-[360px]">
            {component.category === 'interactive-data' ? (
              <DataBlueprintPreview component={component} settings={settings} />
            ) : (
              <CursorBlueprintPreview component={component} settings={settings} />
            )}
          </div>

          <div
            className="flex items-start gap-2.5 border-t px-5 py-3 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-subtle)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-muted)',
            }}
          >
            <Info
              className="mt-0.5 h-3.5 w-3.5 shrink-0"
              style={{ color: 'var(--accent-violet)' }}
            />
            <p>Visual blueprint preview for {component.name}.</p>
          </div>
        </>
      )}
    </div>
  );
}
