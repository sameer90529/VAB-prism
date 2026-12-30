import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { HomePage } from './pages/HomePage';

const ComponentsPage = lazy(() =>
  import('./pages/ComponentsPage').then((m) => ({ default: m.ComponentsPage }))
);
const InteractiveDataPage = lazy(() =>
  import('./pages/InteractiveDataPage').then((m) => ({ default: m.InteractiveDataPage }))
);
const CursorEffectsPage = lazy(() =>
  import('./pages/CursorEffectsPage').then((m) => ({ default: m.CursorEffectsPage }))
);
const ComponentDetailPage = lazy(() =>
  import('./pages/ComponentDetailPage').then((m) => ({ default: m.ComponentDetailPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function PageFallback() {
  return (
    <div
      className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4 py-16"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <span
          className="h-7 w-7 animate-spin rounded-full border-2 border-t-transparent"
          style={{ borderColor: 'var(--border-strong)', borderTopColor: 'var(--accent-violet)' }}
        />
        <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          Loading page...
        </span>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Layout>
          <ErrorBoundary fallbackTitle="Page failed to render">
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/components" element={<ComponentsPage />} />
                <Route
                  path="/components/interactive-data"
                  element={<InteractiveDataPage />}
                />
                <Route
                  path="/components/cursor-effects"
                  element={<CursorEffectsPage />}
                />
                <Route
                  path="/components/:category/:slug"
                  element={<ComponentDetailPage />}
                />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </ErrorBoundary>
        </Layout>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
