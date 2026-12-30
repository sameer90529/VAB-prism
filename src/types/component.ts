export type CategoryId = 'interactive-data' | 'cursor-effects';

export type CodeFormat = 'react' | 'html';

export type ImplementationStatus = 'implemented' | 'phase-2-planned';

export type SizePreset = 'sm' | 'md' | 'lg';

export type SpeedPreset = 'slow' | 'normal' | 'fast';

export type EasingPreset =
  | 'linear'
  | 'easeOutCubic'
  | 'easeOutQuart'
  | 'easeInOutCubic'
  | 'easeOutExpo';

export type CountingDirection = 'up' | 'down';

export type StrokeCapPreset = 'round' | 'butt';

export type BarStylePreset = 'rounded' | 'square';

export type RevealDirection = 'up' | 'down' | 'left';

export type ChartOrientation = 'vertical' | 'horizontal';

export type CursorShapePreset = 'circle' | 'square' | 'diamond' | 'ring';

export interface StatItem {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta?: string;
}

export interface BarDatum {
  label: string;
  value: number;
  color?: string;
}

export interface DataCardItem {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta: string;
  positive: boolean;
  series: number[];
}

export interface RingDatum {
  label: string;
  value: number;
  color: string;
}

export interface CustomizationState {
  primaryColor: string;
  secondaryColor: string;
  size: SizePreset;
  speedMs: number;
  // Shared optional Interactive Data controls
  backgroundColor?: string;
  startValue?: number;
  targetValue?: number;
  decimals?: number;
  useGrouping?: boolean;
  prefix?: string;
  suffix?: string;
  easing?: EasingPreset;
  fontSize?: number;
  // Counting Number Animation controls
  direction?: CountingDirection;
  step?: number;
  intervalMs?: number;
  // Percentage / Progress controls
  percentage?: number;
  trackColor?: string;
  // Circular Progress Indicator controls
  componentSize?: number;
  strokeWidth?: number;
  strokeCap?: StrokeCapPreset;
  showPercentage?: boolean;
  centerText?: string;
  // Linear Progress Bar controls
  barHeight?: number;
  barStyle?: BarStylePreset;
  title?: string;
  // Phase 3 controls (#6 - #12)
  columns?: 2 | 3 | 4;
  staggerMs?: number;
  showLabels?: boolean;
  showValues?: boolean;
  showGrid?: boolean;
  showAreaFill?: boolean;
  showPoints?: boolean;
  revealDirection?: RevealDirection;
  chartOrientation?: ChartOrientation;
  maxValue?: number;
  unitLabel?: string;
  baselineValue?: number;
  variance?: number;
  statItems?: StatItem[];
  barData?: BarDatum[];
  cardItems?: DataCardItem[];
  ringData?: RingDatum[];
  // Phase 4 Cursor Effect controls
  cursorSize?: number;
  cursorShape?: CursorShapePreset;
  followSmoothing?: number;
  magneticStrength?: number;
  interactionRadius?: number;
  trailLength?: number;
  spotlightRadius?: number;
  spotlightBlur?: number;
  effectOpacity?: number;
  hoverScale?: number;
  particleCount?: number;
  particleSize?: number;
  cursorLabel?: string;
}

export type PlaybackState = 'idle' | 'playing' | 'paused' | 'completed';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  route: string;
  description: string;
  longDescription: string;
  accentColor: string;
  componentCount: number;
  iconName: 'bar-chart' | 'mouse-pointer';
  highlights: string[];
}

export interface ComponentItem {
  id: string;
  number: number;
  slug: string;
  name: string;
  category: CategoryId;
  description: string;
  longDescription: string;
  tags: string[];
  featured: boolean;
  status: ImplementationStatus;
  complexity: 'Beginner' | 'Intermediate' | 'Advanced';
  previewKind:
    | 'counter'
    | 'counting'
    | 'percentage'
    | 'circular-progress'
    | 'linear-progress'
    | 'statistics'
    | 'ticker'
    | 'reveal'
    | 'bar-chart'
    | 'data-cards'
    | 'progress-ring'
    | 'live-display'
    | 'custom-cursor'
    | 'magnetic-cursor'
    | 'cursor-trail'
    | 'spotlight-cursor'
    | 'circle-follow'
    | 'smooth-follow'
    | 'cursor-glow'
    | 'text-follow'
    | 'cursor-scale'
    | 'cursor-image'
    | 'particle-trail'
    | 'interactive-hover';
  defaults: CustomizationState;
  plannedCapabilities: string[];
}

export interface ThemeContextValue {
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}
