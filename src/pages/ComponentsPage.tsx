import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/catalog/Breadcrumbs';
import { ComponentCard } from '../components/catalog/ComponentCard';
import { Search } from '../components/catalog/Search';
import { Badge } from '../components/ui/Badge';
import { ALL_COMPONENTS, searchComponents } from '../data/catalog';
import type { CategoryId } from '../types/component';

const FILTER_TABS: { id: CategoryId | 'all'; label: string; count: number }[] = [
  { id: 'all', label: 'All Components', count: ALL_COMPONENTS.length },
  { id: 'interactive-data', label: 'Interactive Data Types', count: 12 },
  { id: 'cursor-effects', label: 'Cursor Effects', count: 12 },
];

export function ComponentsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');

  const filtered = useMemo(
    () => searchComponents(query, activeCategory),
    [query, activeCategory]
  );

  function handleQueryChange(next: string) {
    setQuery(next);
    if (next.trim()) {
      setSearchParams({ q: next }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Components' }]} />

      <div className="mt-6 flex flex-col justify-between gap-6 border-b pb-8 lg:flex-row lg:items-end" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="max-w-2xl">
          <Badge variant="accent">Catalog Index</Badge>
          <h1
            className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: 'var(--text-primary)' }}
          >
            All Components
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed sm:text-base" style={{ color: 'var(--text-muted)' }}>
            Explore all 24 live interactive components across Interactive Data
            Types and Cursor Effects with real-time customization and code exports.
          </p>
        </div>

        <div className="w-full lg:w-80">
          <Search
            value={query}
            onChange={handleQueryChange}
            placeholder="Filter by name or description..."
            id="all-components-search"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex flex-wrap gap-1 rounded-xl border p-1"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-subtle)',
          }}
          role="tablist"
          aria-label="Filter components by category"
        >
          {FILTER_TABS.map((tab) => {
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(tab.id)}
                className="cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all"
                style={{
                  backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: active ? 'var(--shadow-xs)' : 'none',
                }}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
          Showing {filtered.length} of {ALL_COMPONENTS.length} components
        </p>
      </div>

      {filtered.length === 0 ? (
        <div
          className="mt-12 rounded-2xl border px-6 py-16 text-center"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
          }}
        >
          <p className="text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
            No matching components found
          </p>
          <p className="mt-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
            Try adjusting your search query or switching to another category tab.
          </p>
          <button
            type="button"
            onClick={() => {
              handleQueryChange('');
              setActiveCategory('all');
            }}
            className="mt-5 cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((component) => (
            <ComponentCard key={component.id} component={component} />
          ))}
        </div>
      )}
    </div>
  );
}
