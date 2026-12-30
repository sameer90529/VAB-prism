import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Breadcrumbs } from '../components/catalog/Breadcrumbs';
import { CodePanel } from '../components/detail/CodePanel';
import { CustomizationPanel } from '../components/detail/CustomizationPanel';
import { PreviewContainer } from '../components/detail/PreviewContainer';
import { Badge } from '../components/ui/Badge';
import {
  getComponentBySlug,
  getComponentRoute,
  getComponentsByCategory,
} from '../data/catalog';
import { getCategoryById } from '../data/categories';
import type { CustomizationState } from '../types/component';
import { NotFoundPage } from './NotFoundPage';

export function ComponentDetailPage() {
  const { category: categoryParam, slug } = useParams();
  const component = getComponentBySlug(categoryParam, slug);
  const category = getCategoryById(component?.category);

  const [settings, setSettings] = useState<CustomizationState>(() =>
    component
      ? { ...component.defaults }
      : {
          primaryColor: '#6d4aff',
          secondaryColor: '#2563eb',
          size: 'md',
          speedMs: 700,
        }
  );

  useEffect(() => {
    if (component) {
      setSettings({ ...component.defaults });
    }
  }, [component]);

  if (!component || !category) {
    return <NotFoundPage />;
  }

  const isLive = component.status === 'implemented';
  const siblings = getComponentsByCategory(component.category);
  const currentIndex = siblings.findIndex((item) => item.id === component.id);
  const prevItem = currentIndex > 0 ? siblings[currentIndex - 1] : undefined;
  const nextItem =
    currentIndex >= 0 && currentIndex < siblings.length - 1
      ? siblings[currentIndex + 1]
      : undefined;

  const handleReset = () => {
    setSettings({ ...component.defaults });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Components', to: '/components' },
          { label: category.name, to: category.route },
          { label: component.name },
        ]}
      />

      {/* Header */}
      <div
        className="mt-6 flex flex-col gap-4 border-b pb-7"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={component.category === 'interactive-data' ? 'accent' : 'blue'}>
            {category.shortName}
          </Badge>
          <Badge variant="neutral">
            #{String(component.number).padStart(2, '0')}
          </Badge>
          <Badge variant="neutral">{component.complexity}</Badge>
          {isLive ? (
            <Badge variant="ready">Live • Interactive</Badge>
          ) : (
            <Badge variant="planned">Phase 2 Animation Pending</Badge>
          )}
        </div>

        <h1
          className="text-3xl font-bold tracking-tight sm:text-4xl"
          style={{ color: 'var(--text-primary)' }}
        >
          {component.name}
        </h1>

        <p
          className="max-w-3xl text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--text-muted)' }}
        >
          {component.longDescription}
        </p>
      </div>

      {/* Preview + Customization Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_340px]">
        <PreviewContainer
          component={component}
          settings={settings}
          onResetSettings={handleReset}
        />
        <CustomizationPanel
          component={component}
          settings={settings}
          defaults={component.defaults}
          onUpdate={(patch) => setSettings((prev) => ({ ...prev, ...patch }))}
          onReset={handleReset}
        />
      </div>

      {/* Code Panel */}
      <div className="mt-8">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2
              className="text-lg font-semibold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              {isLive ? 'Component Source Code' : 'Starter Source Code'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {isLive
                ? 'Complete working implementation reflecting your active settings for both React + TypeScript + Tailwind CSS and HTML + CSS + JavaScript.'
                : 'Reflects your live customization settings. Animation logic will be added in Phase 2.'}
            </p>
          </div>
        </div>
        <CodePanel component={component} settings={settings} />
      </div>

      {/* Capabilities */}
      <section
        className="mt-8 rounded-2xl border p-6"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <h2
          className="text-sm font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          {isLive ? 'Implemented Capabilities' : 'Planned Capabilities (Phase 2)'}
        </h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          {isLive
            ? 'All listed features are live in the preview above and included in the generated React and HTML source code.'
            : 'These features are documented for the next phase and are not yet active in this build.'}
        </p>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {component.plannedCapabilities.map((cap) => (
            <li
              key={cap}
              className="flex items-start gap-2.5 text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                style={{
                  color: isLive ? '#10b981' : 'var(--accent-violet)',
                }}
              />
              <span>{cap}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Sibling Navigation */}
      <nav
        aria-label="Adjacent components"
        className="mt-10 grid gap-4 border-t pt-8 sm:grid-cols-2"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {prevItem ? (
          <Link
            to={getComponentRoute(prevItem)}
            className="prism-surface-card flex items-center gap-3 p-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" style={{ color: 'var(--text-subtle)' }} />
            <div className="min-w-0">
              <div className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                Previous
              </div>
              <div
                className="truncate text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {prevItem.name}
              </div>
            </div>
          </Link>
        ) : (
          <div />
        )}

        {nextItem && (
          <Link
            to={getComponentRoute(nextItem)}
            className="prism-surface-card flex items-center justify-end gap-3 p-4 text-right"
          >
            <div className="min-w-0">
              <div className="text-[11px]" style={{ color: 'var(--text-subtle)' }}>
                Next
              </div>
              <div
                className="truncate text-sm font-semibold"
                style={{ color: 'var(--text-primary)' }}
              >
                {nextItem.name}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--text-subtle)' }} />
          </Link>
        )}
      </nav>
    </div>
  );
}
