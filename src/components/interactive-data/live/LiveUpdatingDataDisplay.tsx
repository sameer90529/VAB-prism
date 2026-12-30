import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import type { PlaybackState } from '../../../types/component';
import { formatNumericValue, prefersReducedMotion } from './easing';
import type { LiveControlHandle } from './AnimatedNumberCounter';

export interface LiveUpdatingDataDisplayProps {
  title: string;
  unitLabel: string;
  baselineValue: number;
  variance: number;
  intervalMs: number;
  primaryColor: string;
  secondaryColor: string;
  showAreaFill: boolean;
  showPoints: boolean;
  autoPlay?: boolean;
  onControllerReady?: (handle: LiveControlHandle) => void;
}

const HISTORY_LEN = 18;

function makeInitialHistory(base: number): number[] {
  return Array.from({ length: HISTORY_LEN }, (_, i) =>
    Math.round(base + Math.sin(i * 0.7) * Math.max(10, base * 0.04))
  );
}

export function LiveUpdatingDataDisplay({
  title,
  unitLabel,
  baselineValue,
  variance,
  intervalMs,
  primaryColor,
  secondaryColor,
  showAreaFill,
  showPoints,
  autoPlay = true,
  onControllerReady,
}: LiveUpdatingDataDisplayProps) {
  const safeBase = Number.isFinite(baselineValue) ? baselineValue : 1248;
  const safeVar = Math.max(1, Math.abs(variance));
  const safeInterval = Math.max(250, Math.round(intervalMs));

  const [history, setHistory] = useState<number[]>(() => makeInitialHistory(safeBase));
  const [delta, setDelta] = useState(0);
  const [playbackState, setPlaybackState] = useState<PlaybackState>(
    autoPlay && !prefersReducedMotion() ? 'playing' : 'idle'
  );
  const [flash, setFlash] = useState(false);

  const timerRef = useRef<number | null>(null);
  const flashTimerRef = useRef<number | null>(null);
  const latestRef = useRef<number>(safeBase);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
  }, []);

  const pushSample = useCallback(() => {
    const prev = latestRef.current;
    // Gentle mean-reverting random walk around baseline
    const drift = (safeBase - prev) * 0.25;
    const step = (Math.random() * 2 - 1) * safeVar + drift;
    const next = Math.max(0, Math.round(prev + step));
    latestRef.current = next;
    setDelta(next - prev);
    setHistory((h) => [...h.slice(-(HISTORY_LEN - 1)), next]);
    setFlash(true);
    if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlash(false), 280);
  }, [safeBase, safeVar]);

  const start = useCallback(() => {
    clearTimers();
    if (prefersReducedMotion()) {
      setPlaybackState('paused');
      return;
    }
    setPlaybackState('playing');
    timerRef.current = window.setInterval(pushSample, safeInterval);
  }, [clearTimers, pushSample, safeInterval]);

  const pause = useCallback(() => {
    clearTimers();
    setPlaybackState('paused');
  }, [clearTimers]);

  const replay = useCallback(() => {
    clearTimers();
    latestRef.current = safeBase;
    setHistory(makeInitialHistory(safeBase));
    setDelta(0);
    start();
  }, [clearTimers, safeBase, start]);

  const reset = useCallback(() => {
    clearTimers();
    latestRef.current = safeBase;
    setHistory(makeInitialHistory(safeBase));
    setDelta(0);
    setPlaybackState('idle');
  }, [clearTimers, safeBase]);

  useEffect(() => {
    latestRef.current = safeBase;
    setHistory(makeInitialHistory(safeBase));
    setDelta(0);
    if (autoPlay && !prefersReducedMotion()) {
      start();
    } else {
      clearTimers();
      setPlaybackState('idle');
    }
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeBase, safeVar, safeInterval, autoPlay]);

  useEffect(() => {
    onControllerReady?.({
      playbackState,
      play: start,
      pause,
      resume: start,
      replay,
      reset,
    });
  }, [playbackState, start, pause, replay, reset, onControllerReady]);

  const current = history[history.length - 1] ?? safeBase;
  const minVal = Math.min(...history);
  const maxVal = Math.max(...history);
  const range = Math.max(1, maxVal - minVal);
  const w = 320;
  const h = 76;
  const pts = history.map((val, idx) => ({
    x: (idx / Math.max(1, history.length - 1)) * (w - 8) + 4,
    y: h - 6 - ((val - minVal) / range) * (h - 14),
  }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${h} L ${pts[0].x.toFixed(1)} ${h} Z`;
  const isUp = delta >= 0;

  return (
    <div
      className="w-full max-w-md rounded-2xl border p-6 transition-colors"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: flash ? primaryColor : 'var(--border-default)',
        boxShadow: 'var(--shadow-sm)',
      }}
      data-component="live-updating-data-display"
      data-value={String(current)}
      data-state={playbackState}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
          <span
            className={`inline-block h-2 w-2 rounded-full ${playbackState === 'playing' ? 'animate-pulse' : ''}`}
            style={{ backgroundColor: playbackState === 'playing' ? '#10b981' : 'var(--text-subtle)' }}
          />
          {title}
        </span>
        <span
          className="inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold"
          style={{
            backgroundColor: isUp ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
            color: isUp ? '#059669' : '#ef4444',
          }}
        >
          {isUp ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
          {isUp ? '+' : ''}
          {delta}
        </span>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span
          className="font-mono text-4xl font-bold tracking-tight tabular-nums transition-colors"
          style={{ color: flash ? primaryColor : 'var(--text-primary)' }}
        >
          {formatNumericValue(current, { decimals: 0, useGrouping: true })}
        </span>
        <span className="text-sm font-medium" style={{ color: secondaryColor }}>
          {unitLabel}
        </span>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="mt-5 h-[76px] w-full overflow-visible" fill="none">
        {showAreaFill && (
          <path d={areaPath} fill={primaryColor} fillOpacity={0.12} />
        )}
        <path
          d={linePath}
          stroke={primaryColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {showPoints && (
          <circle
            cx={pts[pts.length - 1].x}
            cy={pts[pts.length - 1].y}
            r="4"
            fill={secondaryColor}
          />
        )}
      </svg>

      <div className="mt-3 flex items-center justify-between font-mono text-[11px] tabular-nums" style={{ color: 'var(--text-subtle)' }}>
        <span>Min: {formatNumericValue(minVal)}</span>
        <span>Interval: {safeInterval}ms</span>
        <span>Max: {formatNumericValue(maxVal)}</span>
      </div>
    </div>
  );
}
