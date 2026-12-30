import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ComponentCard } from '../components/catalog/ComponentCard';
import { CategoryCard } from '../components/home/CategoryCard';
import { FrameworkSupport } from '../components/home/FrameworkSupport';
import { Hero } from '../components/home/Hero';
import { Badge } from '../components/ui/Badge';
import { FEATURED_COMPONENTS } from '../data/catalog';
import { CATEGORIES } from '../data/categories';

export function HomePage() {
  return (
    <div>
      <Hero />

      {/* Featured Components */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Badge variant="neutral">Featured Components</Badge>
            <h2
              className="mt-3 text-3xl font-bold tracking-tight"
              style={{ color: 'var(--text-primary)' }}
            >
              Featured Components
            </h2>
            <p
              className="mt-2 max-w-xl text-sm sm:text-base"
              style={{ color: 'var(--text-muted)' }}
            >
              A selection of highlighted Interactive Data Types and Cursor Effects
              ready to preview, customize, and export.
            </p>
          </div>

          <Link
            to="/components"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold transition-colors hover:underline"
            style={{ color: 'var(--accent-violet)' }}
          >
            <span>View all 24 components</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED_COMPONENTS.map((component) => (
            <ComponentCard key={component.id} component={component} />
          ))}
        </div>
      </section>

      {/* Category Showcase */}
      <section
        id="categories"
        className="scroll-mt-20 border-t py-20"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <Badge variant="blue">Category Showcase</Badge>
            <h2
              className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              Two focused collections
            </h2>
            <p
              className="mt-3 text-sm sm:text-base"
              style={{ color: 'var(--text-muted)' }}
            >
              Explore cleanly separated catalogs built around data storytelling
              and creative pointer interactions.
            </p>
          </div>

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {CATEGORIES.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      <FrameworkSupport />
    </div>
  );
}
