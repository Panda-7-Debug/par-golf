# Par — Golf Tracker

A personal golf tracking PWA. Local-only (IndexedDB via Dexie), no backend, no
cloud, no auth. Built with Next.js 15 + TypeScript + Tailwind. Installable to
the iOS home screen.

## Run locally

**Easiest:** double-click [`run.bat`](run.bat). It installs deps on the first
run, starts the dev server, and opens <http://localhost:3000> in your browser.

**Manually:**

```bash
pnpm install
pnpm dev
```

Open <http://localhost:3000>. On viewports wider than 768px the app renders
inside an iPhone-style frame so you can test from the desktop while developing.

Other scripts:

```bash
pnpm build       # production build
pnpm start       # serve production build
pnpm typecheck   # tsc --noEmit
```

## Data model

Everything lives in IndexedDB (database name `par-golf`).

- `rounds` — `{ id, course, loc, date, venue, pars[18], holes[18], score, par, createdAt }`
- `clubs` — `{ id, name, brand, model, loft, yards, shaft, order }`
- `settings` — singleton row with `themeMode`, `accent`, `userName`, `customBrands`

Default clubs and a default settings row are seeded on first launch. Wipe via
Settings → Clear all data, or by deleting the IndexedDB in DevTools.

## Deploy

### 1. Push to GitHub (private)

Open Git Bash in this folder, then:

```bash
git init
git add .
git commit -m "Initial commit: Par golf tracker"
git branch -M main

# Create a private repo and push (uses GitHub CLI; install if needed: https://cli.github.com/)
gh repo create par-golf --private --source=. --remote=origin --push
```

If you don't use the `gh` CLI, do it manually instead:

1. Create a new private repo at <https://github.com/new> named `par-golf` (no README, no .gitignore, no license).
2. Then:
   ```bash
   git remote add origin git@github.com:<your-user>/par-golf.git
   git push -u origin main
   ```

### 2. Deploy on Vercel

1. Go to <https://vercel.com/new>.
2. **Add New → Project → Import Git Repository**.
3. Pick `par-golf`. Vercel auto-detects Next.js — leave all defaults.
4. **No environment variables are needed.**
5. Click **Deploy**. Auto-deploy on push to `main` is enabled by default.

After the first deploy, Vercel gives you a `https://par-golf-xxx.vercel.app`
URL. Set up a custom domain in Project Settings → Domains if you want.

### 3. Install as a PWA on iPhone

1. Open the Vercel URL in **Safari** (not Chrome — only Safari can install PWAs on iOS).
2. Tap the **Share** button (square with up arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Confirm. The Par icon appears on your home screen.
5. Open it from the home screen — it runs full-screen, no Safari chrome.

The app works offline after the first load (service worker caches the shell;
all data lives on the device).

#### iOS PWA notes — already configured

- `apple-mobile-web-app-capable=yes` and `apple-mobile-web-app-status-bar-style=black-translucent` are set via `metadata.appleWebApp` in [src/app/layout.tsx](src/app/layout.tsx).
- `apple-touch-icon` (180×180) is generated at build time from [src/app/apple-icon.tsx](src/app/apple-icon.tsx).
- `theme-color` is set to match light/dark backgrounds via the `viewport` export.
- `viewport-fit=cover` is set so the layout respects safe-area insets (notch + home indicator).

## Project layout

```
src/
  app/
    layout.tsx            providers + SW registration + desktop frame wrapper
    page.tsx              Dashboard
    history/page.tsx      History list
    history/[id]/page.tsx Round detail
    bag/page.tsx          Bag (CRUD + reorder)
    add/page.tsx          Add / Edit round (?edit=id)
    settings/page.tsx     Theme, accent, name, data export/import/clear
    icon.tsx              auto-generated favicon
    apple-icon.tsx        auto-generated apple-touch-icon
    globals.css
  components/
    ParScreen, ParTabBar, ParPrimitives, ScoreMark, ScoreStepper, ScoreTrend
    DeviceFrame           desktop iPhone frame (>768px)
    ClubEditorSheet, ThemeProvider, ServiceWorkerRegister, icons.tsx
  lib/
    db.ts                 Dexie schema + seed
    theme.ts              tokens (mirrors design tokens.jsx)
    stats.ts              dashboard aggregates
    format.ts             date helpers
    hooks/                useRounds, useClubs, useSettings
public/
  manifest.json
  sw.js                   minimal cache-first / network-first SW
  icon.svg                manifest icon
design-reference/         original Claude Design export (not built; reference only)
run.bat                   one-click Windows launcher
```

## Tech notes

- Theme uses CSS variables (`--par-bg`, `--par-text`, etc.) set on `<html>`. The
  `ThemeProvider` toggles a `.theme-dark` class and updates `--par-accent` /
  `--par-accent-soft` based on settings, so accent changes are instant.
- The status-bar safe-area is set via `--par-status-pad`. On mobile it equals
  `env(safe-area-inset-top)`. Inside the desktop iPhone frame it's overridden to
  `54px` so screens leave room for the simulated dynamic island.
- Trend chart uses Recharts. Everything else is hand-rolled.
