import { useCallback, useEffect, useRef, useState } from 'react';
import type { CountingDirection, PlaybackState } from '../../../types/component';
import { prefersReducedMotion } from './easing';

interface UseStepCounterOptions {
  startValue: number;
  targetValue: number;
  step: number;
  intervalMs: number;
  direction: CountingDirection;
  autoPlay?: boolean;
  restartKey?: string | number;
}

export interface StepCounterController {
  value: number;
  ticks: number;
  totalTicks: number;
  progress: number;
  playbackState: PlaybackState;
  play: () => void;
  pause: () => void;
  resume: () => void;
  replay: () => void;
  reset: () => void;
}

function resolveBounds(start: number, end: number, direction: CountingDirection) {
  const low = Math.min(start, end);
  const high = Math.max(start, end);
  if (direction === 'down') {
    return { from: high, to: low };
  }
  return { from: low, to: high };
}

export function useStepCounter({
  startValue,
  targetValue,
  step,
  intervalMs,
  direction,
  autoPlay = true,
  restartKey,
}: UseStepCounterOptions): StepCounterController {
  const safeStep = Math.max(0.01, Math.abs(step));
  const safeInterval = Math.max(20, Math.round(intervalMs));
  const { from, to } = resolveBounds(startValue, targetValue, direction);
  const span = Math.abs(to - from);
  const totalTicks = span === 0 ? 0 : Math.ceil(span / safeStep);

  const [value, setValue] = useState(from);
  const [ticks, setTicks] = useState(0);
  const [playbackState, setPlaybackState] = useState<PlaybackState>(
    autoPlay ? 'playing' : 'idle'
  );

  const timerRef = useRef<number | null>(null);
  const currentRef = useRef<number>(from);
  const tickRef = useRef<number>(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const runTimer = useCallback(() => {
    clearTimer();
    if (from === to) {
      currentRef.current = to;
      setValue(to);
      setPlaybackState('completed');
      return;
    }

    if (prefersReducedMotion()) {
      currentRef.current = to;
      tickRef.current = totalTicks;
      setValue(to);
      setTicks(totalTicks);
      setPlaybackState('completed');
      return;
    }

    setPlaybackState('playing');
    const sign = direction === 'down' ? -1 : 1;

    timerRef.current = window.setInterval(() => {
      const nextRaw = currentRef.current + sign * safeStep;
      const reached =
        direction === 'down' ? nextRaw <= to : nextRaw >= to;
      const clampedNext = reached ? to : Number(nextRaw.toFixed(4));

      currentRef.current = clampedNext;
      tickRef.current += 1;
      setValue(clampedNext);
      setTicks(tickRef.current);

      if (reached) {
        clearTimer();
        setPlaybackState('completed');
      }
    }, safeInterval);
  }, [clearTimer, direction, from, safeInterval, safeStep, to, totalTicks]);

  const replay = useCallback(() => {
    clearTimer();
    currentRef.current = from;
    tickRef.current = 0;
    setValue(from);
    setTicks(0);
    runTimer();
  }, [clearTimer, from, runTimer]);

  const play = useCallback(() => {
    if (currentRef.current === to) {
      replay();
    } else {
      runTimer();
    }
  }, [replay, runTimer, to]);

  const pause = useCallback(() => {
    clearTimer();
    setPlaybackState((prev) => (prev === 'playing' ? 'paused' : prev));
  }, [clearTimer]);

  const resume = useCallback(() => {
    if (currentRef.current === to) {
      replay();
    } else {
      runTimer();
    }
  }, [replay, runTimer, to]);

  const reset = useCallback(() => {
    clearTimer();
    currentRef.current = from;
    tickRef.current = 0;
    setValue(from);
    setTicks(0);
    setPlaybackState('idle');
  }, [clearTimer, from]);

  useEffect(() => {
    currentRef.current = from;
    tickRef.current = 0;
    setValue(from);
    setTicks(0);
    if (autoPlay) {
      runTimer();
    } else {
      clearTimer();
      setPlaybackState('idle');
    }
    return clearTimer;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, safeStep, safeInterval, direction, restartKey, autoPlay]);

  useEffect(() => clearTimer, [clearTimer]);

  const progress = span === 0 ? 1 : Math.min(1, Math.abs(value - from) / span);

  return {
    value,
    ticks,
    totalTicks,
    progress,
    playbackState,
    play,
    pause,
    resume,
    replay,
    reset,
  };
}
