import { useCallback, useEffect, useRef, useState } from 'react';
import type { EasingPreset, PlaybackState } from '../../../types/component';
import { applyEasing, prefersReducedMotion } from './easing';

interface UseRafProgressOptions {
  durationMs: number;
  easing: EasingPreset;
  autoPlay?: boolean;
  /** Changing this key cleanly restarts the animation from 0 */
  restartKey?: string | number;
}

export interface RafProgressController {
  /** Raw linear progress [0, 1] */
  rawProgress: number;
  /** Eased progress [0, 1] */
  easedProgress: number;
  playbackState: PlaybackState;
  play: () => void;
  pause: () => void;
  resume: () => void;
  replay: () => void;
  reset: () => void;
}

export function useRafProgress({
  durationMs,
  easing,
  autoPlay = true,
  restartKey,
}: UseRafProgressOptions): RafProgressController {
  const safeDuration = Math.max(100, durationMs);
  const [rawProgress, setRawProgress] = useState(0);
  const [playbackState, setPlaybackState] = useState<PlaybackState>(
    autoPlay ? 'playing' : 'idle'
  );

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const pausedProgressRef = useRef<number>(0);
  const durationRef = useRef<number>(safeDuration);

  durationRef.current = safeDuration;

  const cancelFrame = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(
    (now: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = now - pausedProgressRef.current * durationRef.current;
      }
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / durationRef.current);
      pausedProgressRef.current = next;
      setRawProgress(next);

      if (next < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        startTimeRef.current = null;
        setPlaybackState('completed');
      }
    },
    []
  );

  const startFrom = useCallback(
    (fromProgress: number) => {
      cancelFrame();
      if (prefersReducedMotion()) {
        pausedProgressRef.current = 1;
        startTimeRef.current = null;
        setRawProgress(1);
        setPlaybackState('completed');
        return;
      }
      pausedProgressRef.current = fromProgress;
      startTimeRef.current = null;
      setRawProgress(fromProgress);
      setPlaybackState('playing');
      rafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelFrame, tick]
  );

  const play = useCallback(() => {
    if (pausedProgressRef.current >= 1) {
      startFrom(0);
    } else {
      startFrom(pausedProgressRef.current);
    }
  }, [startFrom]);

  const pause = useCallback(() => {
    cancelFrame();
    startTimeRef.current = null;
    setPlaybackState((prev) => (prev === 'playing' ? 'paused' : prev));
  }, [cancelFrame]);

  const resume = useCallback(() => {
    if (pausedProgressRef.current >= 1) {
      startFrom(0);
      return;
    }
    startFrom(pausedProgressRef.current);
  }, [startFrom]);

  const replay = useCallback(() => {
    startFrom(0);
  }, [startFrom]);

  const reset = useCallback(() => {
    cancelFrame();
    pausedProgressRef.current = 0;
    startTimeRef.current = null;
    setRawProgress(0);
    setPlaybackState('idle');
  }, [cancelFrame]);

  // Auto-play on mount or restartKey change
  useEffect(() => {
    if (autoPlay) {
      startFrom(0);
    } else {
      cancelFrame();
      pausedProgressRef.current = 0;
      startTimeRef.current = null;
      setRawProgress(0);
      setPlaybackState('idle');
    }
    return cancelFrame;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restartKey, autoPlay]);

  // Clean up on unmount
  useEffect(() => cancelFrame, [cancelFrame]);

  const easedProgress = applyEasing(rawProgress, easing);

  return {
    rawProgress,
    easedProgress,
    playbackState,
    play,
    pause,
    resume,
    replay,
    reset,
  };
}
