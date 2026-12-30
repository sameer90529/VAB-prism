import { useEffect, useState } from 'react';

export function usePointerCapabilities(): {
  isTouchOnly: boolean;
  reducedMotion: boolean;
} {
  const [caps, setCaps] = useState({ isTouchOnly: false, reducedMotion: false });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');

    const update = () => {
      setCaps({
        isTouchOnly: coarseMq.matches && !window.matchMedia('(pointer: fine)').matches,
        reducedMotion: motionMq.matches,
      });
    };
    update();
    coarseMq.addEventListener?.('change', update);
    motionMq.addEventListener?.('change', update);
    return () => {
      coarseMq.removeEventListener?.('change', update);
      motionMq.removeEventListener?.('change', update);
    };
  }, []);

  return caps;
}
