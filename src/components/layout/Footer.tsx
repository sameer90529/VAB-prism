import { Link } from 'react-router-dom';
import { Logo } from '../brand/Logo';

export function Footer() {
  return (
    <footer
      className="border-t"
      style={{
        backgroundColor: 'var(--bg-page)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2">
            <Link to="/" aria-label="VAB PRISM Home">
              <Logo />
            </Link>
            <p
              className="mt-4 max-w-md text-sm leading-relaxed"
              style={{ color: 'var(--text-muted)' }}
            >
              A modern developer platform for live interactive data visualizations
              and creative cursor effects, featuring real-time customization and
              standalone React &amp; HTML exports.
            </p>
          </div>

          <div>
            <h3
              className="text-xs font-semibold uppercase tracking-[0.06em]"
              style={{ color: 'var(--text-primary)' }}
            >
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link
                  to="/components"
                  className="transition-colors hover:underline"
                  style={{ color: 'var(--text-muted)' }}
                >
                  All Components (24)
                </Link>
              </li>
              <li>
                <Link
                  to="/components/interactive-data"
                  className="transition-colors hover:underline"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Interactive Data Types
                </Link>
              </li>
              <li>
                <Link
                  to="/components/cursor-effects"
                  className="transition-colors hover:underline"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Cursor Effects
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3
              className="text-xs font-semibold uppercase tracking-[0.06em]"
              style={{ color: 'var(--text-primary)' }}
            >
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm" style={{ color: 'var(--text-muted)' }}>
              <li>12 Interactive Data Types</li>
              <li>12 Scoped Cursor Effects</li>
              <li>React + TS &amp; HTML/CSS/JS Exports</li>
            </ul>
          </div>
        </div>

        <div
          className="mt-10 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center"
          style={{
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-subtle)',
          }}
        >
          <p>&copy; {new Date().getFullYear()} VAB PRISM. All 24 components live.</p>
          <p>Client-side application • No backend or database required</p>
        </div>
      </div>
    </footer>
  );
}
