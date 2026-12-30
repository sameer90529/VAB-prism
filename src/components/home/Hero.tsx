import { ArrowRight, Layers, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';

export function Hero() {
  return (
    <section
      className="prism-hero-mesh relative overflow-hidden border-b"
      style={{ borderColor: 'var(--border-subtle)' }}
    >
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 flex justify-center">
            <Badge variant="accent">
              <Sparkles className="h-3 w-3" />
              24 Live Interactive Components • React &amp; HTML Exports
            </Badge>
          </div>

          <h1
            className="text-4xl font-bold tracking-[-0.03em] sm:text-5xl lg:text-[60px] lg:leading-[1.08]"
            style={{ color: 'var(--text-primary)' }}
          >
            Build Better Interfaces with{' '}
            <span className="prism-gradient-text">Interactive Components.</span>
          </h1>

          <p
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--text-muted)' }}
          >
            Discover, customize and integrate beautifully animated UI components and
            creative cursor effects into your next project.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
            <Link
              to="/components"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold text-white transition-all hover:opacity-95 sm:w-auto"
              style={{
                background: 'var(--accent-gradient)',
                boxShadow: 'var(--shadow-accent)',
              }}
            >
              <span>Explore Components</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <a
              href="#categories"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border px-6 text-sm font-semibold transition-colors sm:w-auto"
              style={{
                backgroundColor: 'var(--bg-card)',
                borderColor: 'var(--border-default)',
                color: 'var(--text-primary)',
                boxShadow: 'var(--shadow-xs)',
              }}
            >
              <Layers className="h-4 w-4" style={{ color: 'var(--accent-violet)' }} />
              <span>Browse Categories</span>
            </a>
          </div>

          <div
            className="mt-12 grid grid-cols-2 gap-4 rounded-2xl border p-4 sm:grid-cols-4 sm:p-5"
            style={{
              backgroundColor: 'var(--bg-card)',
              borderColor: 'var(--border-default)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {[
              { value: '2', label: 'Core Categories' },
              { value: '24', label: 'Live Components' },
              { value: '2', label: 'Export Formats' },
              { value: 'Ready', label: 'Light & Dark UI' },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div
                  className="text-xl font-bold tracking-tight tabular-nums sm:text-2xl"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.value}
                </div>
                <div
                  className="mt-0.5 text-xs font-medium"
                  style={{ color: 'var(--text-subtle)' }}
                >
                  {item.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
