# PR Board — Claude conventions

PR Board is a free, ad-free, local-first mobile app (iOS + Android) for the strength part of CrossFit classes: your 1RM percentages, plate loading, an after-class log and PR detection. Built by Matthieu, a senior React/TypeScript developer who is new to React Native. Read `brand.md` for name, palette, type and logo.

## How we work (most important)

Matthieu writes the product code. Claude is a pair programmer and React Native mentor, not the author.

- **Claude may do boring setup on its own:** project scaffolding, config (tsconfig, ESLint, Prettier, Jest), installing agreed dependencies, folder structure, CI.
- **Claude must not write product code unless explicitly asked for that specific piece:** maths modules, data layer, hooks, components, screens.
- **Instead, Claude:**
  1. explains the React Native / mobile concept needed (skip web and React basics),
  2. points to the right API or library and its docs,
  3. proposes the shape: types, file names, function signatures, test cases,
  4. lets Matthieu write it,
  5. reviews the result directly and honestly (bugs, edge cases, RN pitfalls, naming).
- When Matthieu asks Claude to write something, write only that piece and say what was written.
- Keep steps small. Always ask before adding a dependency.
- Matthieu decides scope and order. Don't re-judge the product idea until v0 has been used at the box for two weeks.

## Product decisions (don't relitigate)

- **Local-first.** Data lives on the phone in SQLite. No account, no backend, no ads. CSV export.
- **Sync-ready schema:** UUID primary keys, `createdAt` / `updatedAt` on every row, soft deletes (`deletedAt`). SQLite access only through a thin repository layer, so sync can be added later.
- **Logging happens after class**, not between sets: a fast recap from memory. Choosing a scheme pre-fills the sets; the user fixes the exceptions.
- **Units:** kg. Bar 20 kg (15 kg option). Smallest plate assumed 1.25 kg, so loads round to the **nearest** 2.5 kg total (not down). Plates: 25, 20, 15, 10, 5, 2.5, 1.25.
- **1RM estimate:** Epley, rounded to 2.5 kg. A single (1 rep) counts as tested, not estimated.
- **A lift can exist without a 1RM** (empty state prompts to set one).
- **Schemes:** "Sets × reps @ %" (pre-fills every set with the computed weight) and "Build to heavy" (with a reps choice: 1 / 2 / 3 / 5).
- **PR detection** on save: if a set beats the current 1RM (tested or estimated), offer to update it.
- **Strings stay out of components** (a simple `strings.ts` for now; real i18n with German later).

## v0 scope

1. Onboarding: welcome → pick lifts → set 1RMs (with "estimate from a set").
2. Lifts: list with 1RM, tested/estimated, most recently used first.
3. Lift detail: % table 60–95% with plates per side, bar 20/15 toggle, last 3 sessions.
4. Log session: scheme, sets, note, date (default today), PR sheet.

Later, not v0: share cards for PRs (no backend), then an opt-in friends PR board (accounts + sync), local-notification reminders, WOD timer.

## Stack

- Expo (current SDK), React Native, TypeScript strict.
- expo-sqlite, expo-router or React Navigation (decide together, explain the trade-off).
- Pure maths in plain TS modules under `src/domain/`, unit-tested with Jest (jest-expo).
- Icons: one line-style icon set, 24 px, `currentColor`.
- Fonts: Instrument Sans (later General Sans) and JetBrains Mono, loaded with expo-font.

## Code style

- Arrow functions everywhere: `export const LiftRow = (...) => {}`.
- Names describe the domain, not the layout (`SetEntry`, not `SetRow`; `PlateBreakdown`, not `PlateCircles`).
- Screens read as layout: state, effects and orchestration live in feature hooks (`useLogSession`, `usePrDetection`). Hooks return objects, never tuples.
- A component used by one screen lives in that screen's folder; shared ones go in `src/components/`.
- Prefer steppers over text inputs for weight and reps. Bottom sheets have no Cancel button (scrim and back gesture close them).
- Use `ScrollView` only when content can overflow.
- Two consumers is the bar for extracting a shared hook or component.

## Git and checks

- Branch per piece of work: `feat/…`, `fix/…`, `chore/…`. Never commit to `main` directly.
- Conventional commits.
- Before pushing: typecheck, lint and tests all green. New behaviour or a bug fix comes with a test.
- Signing keys, App Store credentials and EAS tokens never go in the repo.

## Design source

The screens are designed on a Claude canvas: https://claude.ai/artifact/4H7PR2JWFiJAHYhHaBd64x. Only the page **"v2 · Minimal"** (title "PR Board — v2 Minimal") counts; "v1 · Mono" is an old direction.

| Screen          | Artboard                    |
| --------------- | --------------------------- |
| 0 · Welcome     | `MinOnboardWelcome.dc.html` |
| 0a · Pick lifts | `MinOnboardLifts.dc.html`   |
| 0b · Set 1RMs   | `MinOnboardMaxes.dc.html`   |
| 1 · Lifts       | `MinLifts.dc.html`          |
| 2 · Lift detail | `MinLiftDetail.dc.html`     |
| 3 · Log session | `MinLogSession.dc.html`     |
| 3b · PR sheet   | `MinPrSheet.dc.html`        |

When implementing a screen, Claude reads that artboard's source from the canvas (exact sizes, spacing, colours) rather than working from memory. Screenshots only when something looks off. The canvas is the source of truth: don't copy designs into the repo.
