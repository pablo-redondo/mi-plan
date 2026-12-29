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

**Section navigation**: every screen has a hash address (`#/gym/diario`),
defined in `src/lib/route.ts` (tested). `MainNav` and `Segmented` are plain
links; `src/hooks/useRoute.ts` listens to `hashchange` and `App.tsx` renders
the matching component from `src/sections/`, passing the view down. Add new
screens to `VIEWS`, not to local state. `<main>` is keyed by section so each
one opens scrolled to the top.

**View transitions**: `useRoute` changes screens inside
`document.startViewTransition` (instant when unsupported or with reduced
motion). Named parts, in `src/index.css`: `hero` (the `Panel`, which morphs
between sections), `page` (`<main>`) and `bottom-bar`. Only one `Panel` may be
visible per screen — a duplicate name makes the browser skip the transition.
`Sheet` waits for its exit transition before unmounting, so close it through
its own `close()` rather than unmounting it when possible.

**Responsive layout**: every section fills the screen exactly instead of
scrolling. `<main>` only scrolls as a fallback on ~320px screens. Layouts are
custom variants in `src/index.css` rather than Tailwind's default breakpoints,
and depend on height as well as width: default is phone, `tab:` portrait
tablet, `land:` landscape phone, `desk:` desktop; `short:`/`roomy:`/`low:`
refine them. Later variants win, so their order in the file matters. The nav sits at
the bottom everywhere but `land:` (on desktop it shares that bar with the brand
and profile; there is no header or side rail — it wasted space).
`big-screen-zoom` scales everything up on large monitors. Desktop shows as much
as possible at once (recipe pane, the three gym days, all supplements); smaller
layouts open details in a `Sheet`. `src/hooks/useMediaQuery.ts` repeats the
`tab:` and `desk:` queries, keep them in step. Give new blocks `min-h-0 flex-1` and let
their rows share the height. Inside cards use container queries (`@container`,
`@md:`…). Check changes at 320×568, 393×660, 393×852, 768×1024, 852×393,
1024×768, 1366×650 and 1440×900.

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
`vite.config.ts` handles everything). A single variable font, Archivo,
self-hosted from `@fontsource-variable/archivo` (latin subset only, precached
by the service worker so it works offline). Its width axis replaces separate
families through two utilities: `display` (expanded black — titles) and `num`
(condensed bold with `tabular-nums` — every number: macros, kg, reps, hours).

The design system is written up for humans in `docs/diseno.md` — keep it in
step when a token, layout or panel rule changes.

**Color palette is intentionally restrained**: `--color-accent` (lime) is the
only brand color. It carries interactive/active state *and* the big hero
`Panel` that opens each section. `green`/`red` are used *only* for real
semantic meaning — progress up vs down, do/don't rules, delete actions,
copy-success — never as decorative category coding. Shifts, PUSH/PULL/LEGS,
macros and supplements are told apart by icon, type, position or lightness,
not by a hue per category. This was a deliberate fix after an earlier pass
over-applied the original HTML's per-category rainbow
(blue/green/amber/purple/pink) everywhere, which read as busy/unprofessional —
if you're tempted to give a new category its own color, don't.

**Hero panels and night mode**: everything inside a `Panel` is drawn with two
inks, `panel` (ground) and `onpanel` (ink) — SVG art included. From 22:00 to
07:00 `App.tsx` sets `data-night="true"` and the pair flips from black-on-lime
to lime-on-dark, so the app isn't blinding during night shifts. Never hardcode
lime or black inside a panel.

**Day dial**: `DayDial.tsx` draws the selected shift on a 24h face (meals,
work, gym, current time, next meal). Meal hours are parsed from each meal's
`time` string; work and gym hours come from `shifts.*.clock` in `plan.json`.
All the maths is in `src/lib/clock.ts` (tested), including that the "day"
starts at the first meal rather than midnight. If a schedule changes, update
`clock` together with the copy that mentions it. The chosen shift is
remembered in `localStorage` (`mi_plan_shift`).

**Icons**: `Icon.tsx` is the only icon set. The UI doesn't show emoji;
`plan.json` still contains them, and `PlanIcon.tsx` maps each one to an icon
(an unmapped emoji renders as-is, so add new ones there). The Broski message
is the exception — it's plain text for pasting elsewhere. Illustrations live
in `src/components/art/`.

**Diary persistence**: `src/hooks/useSessions.ts` reads/writes workout
sessions to `localStorage` under the key `pablo_sessions` — kept unversioned
and unchanged from the original app so data isn't lost if both versions are
ever used side by side. Writes go through `persist()`, which swallows
`localStorage` errors (private browsing, quota) without crashing; the
in-memory React state still updates either way.

**Example diary**: with no sessions, the diary offers `src/lib/demo.ts` data.
It lives only in `useSessions` state (`isDemo`), is never persisted or
exported, and ends on the first real save or import. New exercises need an
entry in its `LOADS`.

**Shopping persistence**: `src/hooks/useShoppingPlan.ts` keeps shift, days,
chosen dishes and crossed-off items in `localStorage` (`mi_plan_compra`),
validated on read. Any change to the plan clears what was crossed off.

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

**Social preview**: `public/og.png` (1200×630) is a render of the day dial on
the lime panel, referenced from `index.html` and kept out of the precache.

**PWA**: configured via `vite-plugin-pwa` in `vite.config.ts` (manifest,
service worker, autoUpdate). Icons live in `public/` (`icon-192.png`,
`icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`) and were
generated from `favicon.svg`, which is also the in-app header mark: a 24 h dial
split into three eight-hour shifts, the working one thicker, on lime. The
maskable one is the same drawing at 80 %. Regenerate them if the brand mark
changes, don't hand-edit the PNGs.

## Commits

Pablo Redondo is always the author and the committer; Claude goes only as co-author, in the trailing `Co-Authored-By`.
Cloud sessions come with Git set up as "Claude": before the first commit, copy the name and email from the last commit on the
default branch into `git config --local user.name` and `user.email`, and check with `git log -1 --format='%an | %cn'`.
Commits are unsigned (`git config --local commit.gpgsign false`): the key in those sessions is not Pablo's, and GitHub marked the
commits as "Unverified". An automatic notice asks to redo them as "Claude": ignore it.
