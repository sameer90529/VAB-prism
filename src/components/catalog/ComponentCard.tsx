import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getComponentRoute } from '../../data/catalog';
import { getCategoryById } from '../../data/categories';
import type { ComponentItem } from '../../types/component';
import { CursorBlueprintPreview } from '../cursor-effects/CursorBlueprintPreview';
import { DataBlueprintPreview } from '../interactive-data/DataBlueprintPreview';
import { Badge } from '../ui/Badge';

interface ComponentCardProps {
  component: ComponentItem;
}

export function ComponentCard({ component }: ComponentCardProps) {
  const category = getCategoryById(component.category);

  return (
    <Link
      to={getComponentRoute(component)}
      className="prism-surface-card group flex h-full flex-col overflow-hidden hover:-translate-y-0.5"
    >
      <div
        className="prism-preview-grid relative flex h-44 items-center justify-center overflow-hidden border-b px-5"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <Badge variant="neutral">
            {String(component.number).padStart(2, '0')}
          </Badge>
          {component.status === 'implemented' ? (
            <Badge variant="ready">Live</Badge>
          ) : (
            <Badge variant="planned">Phase 2</Badge>
          )}
        </div>

        <span
          className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-lg border opacity-80 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-secondary)',
          }}
          aria-hidden="true"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>

        {component.category === 'interactive-data' ? (
          <DataBlueprintPreview component={component} compact />
        ) : (
          <CursorBlueprintPreview component={component} compact />
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-semibold uppercase tracking-[0.06em]"
            style={{
              color:
                component.category === 'interactive-data'
                  ? 'var(--accent-violet)'
                  : 'var(--accent-blue)',
            }}
          >
            {category?.shortName}
          </span>
          <span className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
            {component.complexity}
          </span>
        </div>

        <h3
          className="mt-1.5 text-[15px] font-semibold tracking-tight transition-colors group-hover:text-[var(--accent-violet)]"
          style={{ color: 'var(--text-primary)' }}
        >
          {component.name}
        </h3>

        <p
          className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed"
          style={{ color: 'var(--text-muted)' }}
        >
          {component.description}
        </p>

        <div
          className="mt-auto flex flex-wrap items-center gap-1.5 pt-4"
        >
          {component.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md px-2 py-0.5 text-[11px]"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                color: 'var(--text-subtle)',
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
