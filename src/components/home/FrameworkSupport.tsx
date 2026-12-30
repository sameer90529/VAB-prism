import { Code2, FileCode2, Palette, SlidersHorizontal } from 'lucide-react';
import { Badge } from '../ui/Badge';

const FORMATS = [
  {
    title: 'React + TypeScript + Tailwind CSS',
    badge: 'Supported',
    description:
      'Strongly typed component scaffolds styled with Tailwind utility classes and CSS custom property hooks for rapid integration into modern React apps.',
    icon: Code2,
    accent: 'var(--accent-violet)',
    badgeVariant: 'ready' as const,
    meta: ['Type-safe props', 'Tailwind CSS v4 ready', '.tsx download'],
  },
  {
    title: 'HTML + CSS + JavaScript',
    badge: 'Supported',
    description:
      'Framework-free starter files combining semantic HTML, centralized CSS custom properties, and clean vanilla JavaScript initialization stubs.',
    icon: FileCode2,
    accent: 'var(--accent-blue)',
    badgeVariant: 'ready' as const,
    meta: ['Zero build step', 'CSS token variables', '.html download'],
  },
];

const WORKFLOW_HIGHLIGHTS = [
  {
    icon: SlidersHorizontal,
    title: 'Live Token Customization',
    description:
      'Adjust primary/secondary colors, size presets, and animation speed controls on every detail page.',
  },
  {
    icon: Palette,
    title: 'Light & Dark Design System',
    description:
      'Centralized CSS variables power a crisp light-by-default interface and matching dark palette.',
  },
];

export function FrameworkSupport() {
  return (
    <section
      className="border-t py-20"
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <Badge variant="neutral">Framework Support</Badge>
          <h2
            className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: 'var(--text-primary)' }}
          >
            Built for the stack you already ship
          </h2>
          <p
            className="mt-3 text-sm leading-relaxed sm:text-base"
            style={{ color: 'var(--text-muted)' }}
          >
            Every component detail page generates real starter scaffolds in two
            clean output formats with working copy and file download actions.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {FORMATS.map((format) => {
            const Icon = format.icon;
            return (
              <div key={format.title} className="prism-surface-card p-7">
                <div className="flex items-start justify-between gap-4">
                  <span
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      borderColor: 'var(--border-default)',
                      color: format.accent,
                    }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <Badge variant={format.badgeVariant}>{format.badge}</Badge>
                </div>

                <h3
                  className="mt-5 text-lg font-semibold tracking-tight"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {format.title}
                </h3>

                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {format.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {format.meta.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                      style={{
                        backgroundColor: 'var(--bg-subtle)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {WORKFLOW_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-2xl border p-5"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <span
                  className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: 'var(--bg-badge-accent)',
                    color: 'var(--accent-violet)',
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <h4
                    className="text-sm font-semibold"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {item.title}
                  </h4>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
