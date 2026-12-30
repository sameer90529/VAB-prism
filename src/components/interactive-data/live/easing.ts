import type { EasingPreset } from '../../../types/component';

export const EASING_OPTIONS: { value: EasingPreset; label: string }[] = [
  { value: 'easeOutCubic', label: 'Ease Out Cubic' },
  { value: 'easeOutQuart', label: 'Ease Out Quart' },
  { value: 'easeOutExpo', label: 'Ease Out Expo' },
  { value: 'easeInOutCubic', label: 'Ease In-Out Cubic' },
  { value: 'linear', label: 'Linear' },
];

export function applyEasing(t: number, preset: EasingPreset = 'easeOutCubic'): number {
  const x = Math.max(0, Math.min(1, t));
  switch (preset) {
    case 'linear':
      return x;
    case 'easeOutCubic':
      return 1 - Math.pow(1 - x, 3);
    case 'easeOutQuart':
      return 1 - Math.pow(1 - x, 4);
    case 'easeInOutCubic':
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    case 'easeOutExpo':
      return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    default:
      return 1 - Math.pow(1 - x, 3);
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function formatNumericValue(
  value: number,
  options: { decimals?: number; useGrouping?: boolean } = {}
): string {
  const decimals = Math.max(0, Math.min(4, Math.round(options.decimals ?? 0)));
  const useGrouping = options.useGrouping ?? true;
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping,
  }).format(value);
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}
