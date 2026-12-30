import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[68vh] max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6">
      <span
        className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border"
        style={{
          backgroundColor: 'var(--bg-badge-accent)',
          borderColor: 'var(--border-accent)',
          color: 'var(--accent-violet)',
        }}
      >
        <Compass className="h-7 w-7" />
      </span>

      <div className="mt-6">
        <Badge variant="neutral">Error 404</Badge>
      </div>

      <h1
        className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl"
        style={{ color: 'var(--text-primary)' }}
      >
        Page not found
      </h1>

      <p
        className="mt-3 max-w-md text-sm leading-relaxed sm:text-base"
        style={{ color: 'var(--text-muted)' }}
      >
        The route you requested doesn&apos;t exist in VAB PRISM. Head back to the
        homepage or explore our 24 cataloged components.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white transition-opacity hover:opacity-95"
          style={{ background: 'var(--accent-gradient)' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <Link
          to="/components"
          className="inline-flex h-10 items-center justify-center rounded-xl border px-5 text-sm font-semibold transition-colors"
          style={{
            backgroundColor: 'var(--bg-card)',
            borderColor: 'var(--border-default)',
            color: 'var(--text-primary)',
          }}
        >
          Explore Components
        </Link>
      </div>
    </div>
  );
}
