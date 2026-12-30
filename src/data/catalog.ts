import type { CategoryId, ComponentItem } from '../types/component';
import { INTERACTIVE_DATA_COMPONENTS } from './interactive-data';
import { CURSOR_EFFECTS_COMPONENTS } from './cursor-effects';

export const ALL_COMPONENTS: ComponentItem[] = [
  ...INTERACTIVE_DATA_COMPONENTS,
  ...CURSOR_EFFECTS_COMPONENTS,
];

export const FEATURED_COMPONENTS: ComponentItem[] = ALL_COMPONENTS.filter(
  (item) => item.featured
);

export function getComponentsByCategory(category: CategoryId): ComponentItem[] {
  return category === 'interactive-data'
    ? INTERACTIVE_DATA_COMPONENTS
    : CURSOR_EFFECTS_COMPONENTS;
}

export function getComponentBySlug(
  category: string | undefined,
  slug: string | undefined
): ComponentItem | undefined {
  if (!category || !slug) return undefined;
  return ALL_COMPONENTS.find(
    (item) => item.category === category && item.slug === slug
  );
}

export function searchComponents(
  query: string,
  categoryFilter?: CategoryId | 'all'
): ComponentItem[] {
  const normalized = query.trim().toLowerCase();
  const base =
    categoryFilter && categoryFilter !== 'all'
      ? getComponentsByCategory(categoryFilter)
      : ALL_COMPONENTS;

  if (!normalized) return base;

  return base.filter(
    (item) =>
      item.name.toLowerCase().includes(normalized) ||
      item.description.toLowerCase().includes(normalized) ||
      item.tags.some((tag) => tag.toLowerCase().includes(normalized))
  );
}

export function getComponentRoute(item: ComponentItem): string {
  return `/components/${item.category}/${item.slug}`;
}
