import { ArrowRight, BarChart3, Check, MousePointerClick } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CategoryMeta } from '../../types/component';
import { Badge } from '../ui/Badge';

interface CategoryCardProps {
  category: CategoryMeta;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const isData = category.iconName === 'bar-chart';
  const Icon = isData ? BarChart3 : MousePointerClick;

  return (
    <Link
      to={category.route}
      className="prism-surface-card group relative flex flex-col overflow-hidden p-7 hover:-translate-y-0.5"
    >
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-300 group-hover:opacity-100"
        style={{
          background: isData ? 'var(--accent-violet-soft)' : 'var(--accent-blue-soft)',
        }}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-4">
        <span
          className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border"
          style={{
            backgroundColor: isData ? 'var(--bg-badge-accent)' : 'var(--bg-badge-blue)',
            borderColor: isData ? 'var(--border-accent)' : 'var(--border-default)',
            color: isData ? 'var(--accent-violet)' : 'var(--accent-blue)',
          }}
        >
          <Icon className="h-5 w-5" />
        </span>

        <Badge variant={isData ? 'accent' : 'blue'}>
          {category.componentCount} components
        </Badge>
      </div>

      <h3
        className="relative mt-6 text-xl font-semibold tracking-tight"
        style={{ color: 'var(--text-primary)' }}
      >
        {category.name}
      </h3>

      <p
        className="relative mt-2.5 text-sm leading-relaxed"
        style={{ color: 'var(--text-muted)' }}
      >
        {category.description}
      </p>

      <ul className="relative mt-5 space-y-2">
        {category.highlights.map((highlight) => (
          <li
            key={highlight}
            className="flex items-center gap-2 text-xs font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            <span
              className="inline-flex h-4 w-4 items-center justify-center rounded-full"
              style={{
                backgroundColor: isData ? 'var(--bg-badge-accent)' : 'var(--bg-badge-blue)',
                color: isData ? 'var(--accent-violet)' : 'var(--accent-blue)',
              }}
            >
              <Check className="h-2.5 w-2.5" />
            </span>
            {highlight}
          </li>
        ))}
      </ul>

      <div
        className="relative mt-7 flex items-center gap-1.5 text-sm font-semibold transition-colors"
        style={{ color: isData ? 'var(--accent-violet)' : 'var(--accent-blue)' }}
      >
        <span>Browse {category.shortName}</span>
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}
