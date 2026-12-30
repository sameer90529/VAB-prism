# VAB PRISM

A modern developer platform for discovering, customizing, previewing, and exporting **24 live interactive UI components** — **12 Interactive Data Types** and **12 scoped Cursor Effects**.

Built with **React**, **Vite**, **TypeScript**, **Tailwind CSS**, **React Router**, and **Lucide React**. Runs 100% client-side with zero backend or database required.

## Highlights

- **24 Live Components**:
  - **Interactive Data Types (12)**: Animated Number Counter, Counting Number Animation, Percentage Counter, Circular Progress Indicator, Linear Progress Bar, Animated Statistics, Number Ticker, Data Reveal Animation, Interactive Bar Chart, Animated Data Cards, Progress Ring Animation, and Live Updating Data Display.
  - **Cursor Effects (12)**: Custom Cursor, Magnetic Cursor, Cursor Trail, Spotlight Cursor, Circle Following Cursor, Smooth Following Cursor, Cursor Glow Effect, Text Following Cursor, Cursor Scale on Hover, Cursor Image Effect, Particle Cursor Trail, and Interactive Hover Cursor.
- **Dual Code Exports**: Generates standalone, working source code for every component in:
  - **React + TypeScript + Tailwind CSS** (`.tsx`)
  - **HTML + CSS + JavaScript** (`.html`)
- **Live Customization & Controls**: Effect-specific controls for values, labels, colors, sizes, easing, duration, radius, opacity, density, and chart options, plus Play / Pause / Resume / Replay / Reset playback where applicable.
- **Copy & Download**: One-click clipboard copy (with fallback and error feedback) and file download.
- **Light & Dark Themes**: Light theme by default, centralized CSS custom property tokens, and `localStorage` persistence.
- **Accessible & Safe**: Respects `prefers-reduced-motion`, scopes all cursor effects strictly inside their preview containers, gracefully disables desktop pointer effects on touch-only screens, and wraps routes/previews with error boundaries.
- **Code-Split Production Build**: Route-based lazy loading, lazy preview modules, and dynamically imported code generators.

## Tech Stack

- **React 19** & **React Router 7**
- **Vite 6** & **TypeScript 5.8**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **Lucide React**

## Getting Started

```bash
# Install dependencies
npm install

# Start the development server
npm run dev

# Run TypeScript type checks
npm run typecheck

# Build for production
npm run build

# Preview the production build locally
npm run preview
```

## Project Structure

```text
src/
  styles/tokens.css                 # Centralized light/dark design tokens
  context/ThemeContext.tsx          # Theme state & persistence
  types/component.ts                # Shared TypeScript interfaces
  data/
    categories.ts
    catalog.ts
    interactive-data/index.ts       # 12 Interactive Data Types catalog
    cursor-effects/index.ts         # 12 Cursor Effects catalog
  components/
    brand/                          # VAB PRISM logo
    layout/                         # Navbar, Footer, Layout
    home/                           # Hero, CategoryCard, FrameworkSupport
    catalog/                        # ComponentCard, Search, Breadcrumbs
    detail/                         # PreviewContainer, CustomizationPanel, Phase3Controls, CursorControls, CodePanel
    interactive-data/               # Blueprints + 12 live data components & animation hooks
    cursor-effects/                 # Blueprints + 12 live scoped cursor effects
    ui/                             # Badge, ThemeToggle, ErrorBoundary
  utils/
    codeGenerator.ts                # Dynamic async code-generator router
    interactiveDataCodeGenerator.ts
    interactiveDataCodeGeneratorPart2.ts
    cursorCodeGenerator.ts
    cursorReactSpecs.ts
    download.ts
  pages/
    HomePage.tsx
    ComponentsPage.tsx
    InteractiveDataPage.tsx
    CursorEffectsPage.tsx
    ComponentDetailPage.tsx
    NotFoundPage.tsx
```

## Routes

- `/` — Homepage
- `/components` — All 24 components with search & category filters
- `/components/interactive-data` — 12 Interactive Data Types
- `/components/cursor-effects` — 12 Cursor Effects
- `/components/:category/:slug` — Interactive component detail page
- `*` — 404 Not Found page

## License

MIT
