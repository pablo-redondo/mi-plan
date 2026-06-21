# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm install
pnpm dev       # dev server (Vite)
pnpm build     # tsc -b (type-check) && vite build — build fails on type errors
pnpm lint      # eslint .
pnpm test      # vitest run — unit tests for src/lib and src/hooks
pnpm preview   # serve the production build locally
```

To type-check without building: `pnpm exec tsc -b --noEmit`.

GitHub Actions (`.github/workflows/ci.yml`) runs lint, test and build on every
push to `master` and on PRs.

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

**Style strings in `plan.json` are not used for color anymore**: fields like
`numStyle`, `badgeStyle`, `iconStyle` are raw CSS declaration strings
(`"background:var(--pink-bg);color:var(--pink);"`) carried over verbatim from
the original HTML's inline `style` attributes. They're still in the data but
components deliberately ignore them — see "Color palette" below. Don't wire
them back up without re-reading why they were dropped.

**Theming**: Tailwind v4, configured CSS-first in `src/index.css` via
`@theme` (no `tailwind.config.js`, no PostCSS config — `@tailwindcss/vite` in
`vite.config.ts` handles everything). Three font families: `font-display`
(Archivo Black, headers/section labels), `font-mono` (JetBrains Mono — every
number: macros, kg, reps, kcal, badges, all with `tabular-nums`), `font-sans`
(Work Sans, body copy). Loaded via Google Fonts `<link>` in `index.html`.

**Color palette is intentionally restrained**: `--color-accent` (lime) is the
only color used for interactive/active/emphasis state. `green`/`red` are used
*only* for real semantic meaning — PR/progress up vs down, delete actions,
copy-success feedback — never as decorative category coding. Everything else
(meal-time-of-day, shift type, PUSH/PULL/LEGS, supplement icons, free-day
blocks) renders in neutral `surface`/`border`/`sub` tones, differentiated by
text/icon/typography, not by a different background color per category. This
was a deliberate fix after an earlier pass over-applied the original HTML's
per-category rainbow (blue/green/amber/purple/pink) everywhere, which read as
busy/unprofessional — if you're tempted to give a new category its own color,
don't; use mono type, an icon, or an accent-only treatment instead.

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

**Diary backup**: the diary (`SessionLogger.tsx` → `HistoryBackup`) can
export all sessions as a JSON file download and re-import them via
`useSessions().importSessions`, deduped by `day+date` and re-sorted newest
first. `parseSessionsExport` in `useSessions.ts` validates the shape before
accepting a file, so a malformed/foreign JSON file fails with an alert
instead of corrupting `localStorage`. This exists because `localStorage` is
the *only* persistence — there's no backend, so losing it loses the whole
training history.

**PWA**: configured via `vite-plugin-pwa` in `vite.config.ts` (manifest,
service worker, autoUpdate). Icons live in `public/` (`icon-192.png`,
`icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) and were
generated from a 2-shape SVG matching the in-app header mark (rotated lime
square on `--color-bg`) — regenerate them the same way if the brand mark
changes, don't hand-edit the PNGs.
