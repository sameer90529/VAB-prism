import { useMemo, useState } from 'react';
import { MousePointerClick } from 'lucide-react';
import { Breadcrumbs } from '../components/catalog/Breadcrumbs';
import { ComponentCard } from '../components/catalog/ComponentCard';
import { Search } from '../components/catalog/Search';
import { Badge } from '../components/ui/Badge';
import { searchComponents } from '../data/catalog';
import { getCategoryById } from '../data/categories';

export function CursorEffectsPage() {
  const category = getCategoryById('cursor-effects')!;
  const [query, setQuery] = useState('');

  const components = useMemo(
    () => searchComponents(query, 'cursor-effects'),
    [query]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Components', to: '/components' },
          { label: category.name },
        ]}
      />

      <div
        className="mt-6 flex flex-col justify-between gap-6 border-b pb-8 lg:flex-row lg:items-end"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="blue">
              <MousePointerClick className="h-3 w-3" />
              {category.componentCount} Live Effects
            </Badge>
            <Badge variant="ready">Pointer Scoped &amp; Touch Safe</Badge>
          </div>
          <h1
            className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: 'var(--text-primary)' }}
          >
            {category.name}
          </h1>
          <p
            className="mt-2.5 text-sm leading-relaxed sm:text-base"
            style={{ color: 'var(--text-muted)' }}
          >
            {category.longDescription}
          </p>
        </div>

        <div className="w-full lg:w-80">
          <Search
            value={query}
            onChange={setQuery}
            placeholder="Search cursor effects..."
            id="cursor-effects-search"
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
          Showing {components.length} of {category.componentCount} effects
        </p>
      </div>

      {components.length === 0 ? (
        <div
          className="mt-8 rounded-2xl border px-6 py-14 text-center"
          style={{
            backgroundColor: 'var(--bg-subtle)',
            borderColor: 'var(--border-default)',
          }}
        >
          <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            No Cursor Effects match &ldquo;{query}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              color: 'var(--text-primary)',
            }}
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {components.map((component) => (
            <ComponentCard key={component.id} component={component} />
          ))}
        </div>
      )}
    </div>
  );
}
