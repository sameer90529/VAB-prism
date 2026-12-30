import { Pause, Play, RotateCcw, RotateCw } from 'lucide-react';
import type { LiveControlHandle } from './AnimatedNumberCounter';

interface PlaybackToolbarProps {
  controller: LiveControlHandle | null;
  onResetAll: () => void;
}

export function PlaybackToolbar({ controller, onResetAll }: PlaybackToolbarProps) {
  const state = controller?.playbackState ?? 'idle';
  const isPlaying = state === 'playing';
  const isPaused = state === 'paused';

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
      role="toolbar"
      aria-label="Animation playback controls"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        {isPlaying ? (
          <button
            type="button"
            onClick={() => controller?.pause()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            <Pause className="h-3.5 w-3.5" style={{ color: 'var(--accent-violet)' }} />
            Pause
          </button>
        ) : isPaused ? (
          <button
            type="button"
            onClick={() => controller?.resume()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <Play className="h-3.5 w-3.5" />
            Resume
          </button>
        ) : (
          <button
            type="button"
            onClick={() => controller?.play()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: 'var(--accent-gradient)' }}
          >
            <Play className="h-3.5 w-3.5" />
            Play
          </button>
        )}

        <button
          type="button"
          onClick={() => controller?.replay()}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          <RotateCw className="h-3.5 w-3.5" />
          Replay
        </button>

        <button
          type="button"
          onClick={() => {
            onResetAll();
            controller?.reset();
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="flex items-center gap-2 text-[11px] font-medium">
        <span
          className="inline-block h-2 w-2 rounded-full"
          style={{
            backgroundColor:
              state === 'playing'
                ? '#10b981'
                : state === 'paused'
                  ? '#f59e0b'
                  : state === 'completed'
                    ? 'var(--accent-violet)'
                    : 'var(--text-subtle)',
          }}
          aria-hidden="true"
        />
        <span className="capitalize" style={{ color: 'var(--text-muted)' }}>
          {state}
        </span>
      </div>
    </div>
  );
}
