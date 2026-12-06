# Stack by AI

Every AI. One Stack. A front end for discovering, searching, comparing and saving AI tools across 16 categories.

**Live site:** https://akberhussain01.github.io/stack-by-ai/

## Features

- **Category browsing** — 16 categories with curated tool counts and descriptions
- **Search** — keyword search with a command palette (`Ctrl/Cmd + K`)
- **Tool detail pages** — `/ai/{slug}` with ratings, badges, tags and similar tools
- **Comparisons** — compare 2–4 tools side by side from a persistent tray
- **Stack Assistant** — recommendations limited to tools in the catalog
- **Find My AI** — guided multi-step finder
- **Trending and collections** — curated views of the catalog
- **My Stack** — save tools and collections (requires an account)
- **Premium** — free/premium split with a simulated checkout; nothing is charged
- **Admin console** — CRUD, analytics, reviews, subscriptions and settings screens
- **Light/dark theme** with system-friendly defaults and reduced-motion support
- **Responsive** layout and keyboard-accessible UI

## Tech stack

- React 19 + TypeScript
- Vite 6
- React Router 7 (data router, lazy-loaded pages)
- Tailwind CSS 4
- lucide-react icons

## Demo scope

This is a **browser-only front end**. The catalog, accounts, subscriptions, reviews and admin actions are client-side simulations backed by `localStorage`:

- No backend, database or payment processing is included
- Passwords are not hashed because no real authentication exists; do not reuse real credentials
- Premium status, daily assistant limits and admin permissions are enforced in the UI only and are not secure
- Seed data lives in `src/data/` and stands in for a production API

When a backend is added, auth, premium entitlements and limits must be enforced server-side.

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Typecheck and build for the root path |
| `npm run build:pages` | Build for GitHub Pages with the `/stack-by-ai/` base path |
| `npm run preview` | Preview the production build |
| `npm run typecheck` | Run TypeScript checks |

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds with `build:pages` and publishes to GitHub Pages. The Pages build also generates a `404.html` redirect so client-side routes survive a refresh or direct link.

If the repository is renamed, update the base path in `scripts/build-pages.mjs` and the Pages URL accordingly.

## Project structure

```
src/
  components/   layout, tools, search, admin and UI primitives
  contexts/     theme, auth, data, user data and toasts
  data/         seed catalog, categories and collections
  services/     storage, auth, subscription, assistant, finder, analytics
  pages/        site, auth and admin routes
  styles/       global CSS, theme tokens and glass utilities
scripts/
  build-pages.mjs   GitHub Pages build with SPA fallback
```

## Keyboard shortcuts

- `Ctrl/Cmd + K` — open command palette
- `Esc` — close dialogs and menus
