import type { CategoryId, CategoryMeta } from '../types/component';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'interactive-data',
    name: 'Interactive Data Types',
    shortName: 'Interactive Data',
    route: '/components/interactive-data',
    description:
      'Animated counters, progress rings, bar charts, and live metric displays designed for crisp SaaS dashboards.',
    longDescription:
      'A curated collection of 12 live data-visualization and numeric motion components with real-time customization, playback controls, and standalone React & HTML exports.',
    accentColor: '#6d4aff',
    componentCount: 12,
    iconName: 'bar-chart',
    highlights: ['Numeric counters', 'Progress indicators', 'Chart & KPI layouts'],
  },
  {
    id: 'cursor-effects',
    name: 'Cursor Effects',
    shortName: 'Cursor Effects',
    route: '/components/cursor-effects',
    description:
      'Expressive pointer interactions including magnetic targets, spotlights, smooth followers, and particle trails.',
    longDescription:
      'A focused suite of 12 interactive cursor effects scoped safely to their preview stages, complete with smooth pointer physics, touch-device fallbacks, and standalone React & HTML exports.',
    accentColor: '#2563eb',
    componentCount: 12,
    iconName: 'mouse-pointer',
    highlights: ['Magnetic & hover states', 'Trails & glow layers', 'Smooth pointer physics'],
  },
];

export function getCategoryById(id: string | undefined): CategoryMeta | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

export function isCategoryId(value: string | undefined): value is CategoryId {
  return value === 'interactive-data' || value === 'cursor-effects';
}
