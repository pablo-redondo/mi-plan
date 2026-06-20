# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm install
pnpm dev       # dev server (Vite)
pnpm build     # tsc -b (type-check) && vite build — build fails on type errors
pnpm lint      # eslint .
pnpm preview   # serve the production build locally
```

There is no test suite in this project.

To type-check without building: `pnpm exec tsc -b --noEmit`.

## Architecture

This is a client-only SPA (no backend, no routing library) for a personal
nutrition/gym/diary plan. It is a rewrite of a single-file HTML/vanilla-JS
prototype (`../rutina/plan_pablo_v9.html`, outside this repo) into typed React
components.

**Section navigation**: `App.tsx` holds the active section (`nutricion` |
`gym` | `suplementos` | `reglas`) in `useState` and renders the matching
component from `src/sections/`. `BottomNav.tsx` drives the switch. There is no
URL-based routing — section state is not deep-linkable.

**Plan content is static data, not hardcoded JSX**: all nutrition/gym/rules
copy lives in `src/data/plan.json`, typed by `src/types/plan.ts`. Section
components (`src/sections/*.tsx`) import this JSON and map over it — they
contain no editorial content themselves. `plan.json` was generated once via
`scripts/extract-data.cjs` (a `cheerio`-based parser over the original HTML)
and is now edited directly; the script is not part of the build and does not
re-run automatically.

**Style strings from the source data**: some fields in `plan.json` (e.g.
`numStyle`, `badgeStyle`, `iconStyle`) are raw CSS declaration strings like
`"background:var(--pink-bg);color:var(--pink);"`, carried over verbatim from
the original HTML's inline `style` attributes. `src/lib/parseStyle.ts`
converts these into React `CSSProperties` objects at render time. The CSS
custom properties they reference (`--pink`, `--pink-bg`, etc., without the
Tailwind `--color-` prefix) are aliased in `src/index.css` specifically so
these strings keep working unmodified — don't remove that alias block without
updating `plan.json`.

**Theming**: Tailwind v4, configured CSS-first in `src/index.css` via
`@theme` (no `tailwind.config.js`, no PostCSS config — `@tailwindcss/vite` in
`vite.config.ts` handles everything). Color tokens mirror the original
design's CSS variables (`--color-accent`, `--color-surface`, etc.) and
Tailwind auto-generates utilities like `bg-surface`, `text-accent` from them.

**Diary persistence**: `src/hooks/useSessions.ts` reads/writes workout
sessions to `localStorage` under the key `pablo_sessions` — kept unversioned
and unchanged from the original app so data isn't lost if both versions are
ever used side by side. Writes go through `persist()`, which swallows
`localStorage` errors (private browsing, quota) without crashing; the
in-memory React state still updates either way.

**Exercise definitions vs. logged sets**: `src/types/diary.ts` defines the
fixed exercise list per day (`EXERCISES: Record<DayKey, ExerciseDef[]>`,
`DayKey` = `PUSH` | `PULL` | `LEGS`) — this is static and intentionally has
fewer exercises per day than the `plan.json` gym routine (the diary tracks
main lifts only, not accessory/core work; this mismatch is intentional and
matches the original app).

**Broski message**: `src/lib/broski.ts` formats a saved session (plus the
previous session for the same day, for kg deltas) into a plain-text summary
the user copies and pastes into Claude.ai by hand — there is no AI API
integration in this app.
