# PR Board — Claude conventions

PR Board is a free, ad-free, local-first mobile app (iOS + Android) for the strength part of CrossFit classes: your 1RM percentages, plate loading, an after-class log and PR detection. Built by Matthieu, a senior React/TypeScript developer who is new to React Native. Read `brand.md` for name, palette, type and logo.

## How we work (most important)

- Matthieu decides scope, order and the product rules in `docs/requirements.md`. Don't re-judge the product idea until v0 has been used at the box for two weeks.
- Before writing code, show the shape (files, types, signatures, test cases) in a few lines, then write it.
- Explain a React Native / mobile decision in plain words when it affects the product (skip web and React basics).
- Keep steps small. Always ask before adding a dependency.

## Product principles (don't relitigate)

These apply to every task. Feature rules (units, plates, rounding, 1RM, schemes, PR detection) live in `docs/requirements.md`, one section per feature, together with their edge cases and open questions. Before building a feature, read its section, push Matthieu on its open questions (he wants to be challenged on edge cases) and record his answers there. Each rule lives in one place only.

- **Local-first.** Data lives on the phone in SQLite. No account, no backend, no ads. CSV export after v0.
- **Sync-ready schema:** UUID primary keys, `createdAt` / `updatedAt` on every row, soft deletes (`deletedAt`). SQLite access only through a thin repository layer, so sync can be added later.
- **Logging happens after class**, not between sets: a fast recap from memory. Choosing a scheme pre-fills the sets; the user fixes the exceptions.

## v0 scope

1. Onboarding: welcome → the Lifts list; 1RMs are set from Lift detail (a single, or estimated from a set of up to 8 reps).
2. Lifts: list with 1RM, tested/estimated, alphabetical for now, in two tabs, Strength and Olympic (15 lifts, `docs/requirements.md` section 7).
3. Lift detail: % table 60–95% with plates per side, bar 20/15 toggle; Weights, Sessions and Movement tabs (`docs/requirements.md` section 7).
4. Log session: scheme, sets, note, date (default today), PR sheet.
5. Progress: rep PRs (2, 3, 5 reps) on the PR sheet, and a progress chart per lift (1RM step line, one point per log). Rules: `docs/requirements.md` sections 5 and 9.

Later, not v0: CSV export, custom lifts, an app icon setting (marker red and the other colourways in `brand.md`), Fontshare's five tints in the theme setting (white, yellow, green, blue, pink; open: instant or on next start), share cards for PRs (no backend), then an opt-in friends PR board (accounts + sync), local-notification reminders, WOD timer, a short FAQ on prboard.app (where the data lives, backups, how 1RMs and PRs are counted; the app itself keeps one line: "Free. No account, no ads, no tracking.").

## Stack

- Expo (current SDK), React Native, TypeScript strict.
- expo-sqlite, expo-router or React Navigation (decide together, explain the trade-off).
- Pure maths in plain TS modules under `src/domain/`, unit-tested with Jest (jest-expo).
- Icons: one line-style icon set, 24 px, `currentColor`.
- Fonts: ABC Areal (UI and main numbers) and Areal Semi Mono (labels, %, dates, units), loaded with expo-font; use `fonts` from `src/theme.ts`, never `fontWeight`. The Areal files never go in this repo (the licence forbids public repositories): the app's TTFs are gitignored (see docs/development.md), and the site's WOFF2s come from the private repo `prboard-fonts` at deploy time (`pages.yml`).

## Code style

- Strings stay out of components (a simple `strings.ts` for now; real i18n with German later).
- Arrow functions everywhere: `export const LiftRow = (...) => {}`.
- Names describe the domain, not the layout (`SetEntry`, not `SetRow`; `PlateBreakdown`, not `PlateCircles`).
- Screens read as layout: state, effects and orchestration live in feature hooks (`useLogSession`, `usePrDetection`). Hooks return objects, never tuples.
- A component used by one screen lives in that screen's folder; shared ones go in `src/components/`.
- Prefer steppers over text inputs for weight and reps. Bottom sheets have no Cancel button (scrim and back gesture close them).
- Use `ScrollView` only when content can overflow.
- Two consumers is the bar for extracting a shared hook or component.
- Look before you write: search `src/components/`, `src/domain/` and `src/utils/` for an existing style or helper first. The second copy is when to extract, not the fifth (the outlined card was copied 5× before `Card`; `hasChanged` re-implemented `haveSameSets`).
- Don't read data only to guard a call that already handles the empty case (the Lifts list read every lift's last log just to skip `getNewRecord`, which returns `null` with no log).
- Repositories take `now` from the service, never `new Date()` themselves, so everything one service call writes carries the same timestamp.

## Git and checks

- Branch per piece of work: `feat/…`, `fix/…`, `chore/…`. Never commit to `main` directly.
- Conventional commits.
- Before pushing: typecheck, lint and tests all green. New behaviour or a bug fix comes with a test.
- A change to a screen, the theme or the site's copy that the README shows: run the `readme-sync` skill before pushing.
- Signing keys, App Store credentials and EAS tokens never go in the repo.

## Design source

The screens are designed on a Claude canvas: https://claude.ai/artifact/4H7PR2JWFiJAHYhHaBd64x. Only the page **"v2 · Minimal"** (title "PR Board — v2 Minimal") counts; "v1 · Mono" is an old direction.

| Screen          | Artboard                         |
| --------------- | -------------------------------- |
| 0 · Welcome     | `Next.dc.html` (\*)              |
| Add lift, hide  | (\*\*)                           |
| 0b · Set 1RMs   | `MinOnboardMaxes.dc.html`        |
| 1 · Lifts       | `MinLifts.dc.html`               |
| 2 · Lift detail | `MinLiftDetail.dc.html` (\*\*\*) |
| 3 · Log session | `MinLogSession.dc.html`          |
| 3b · PR sheet   | `MinPrSheet.dc.html`             |

(\*\*) Add lift and Hide from list live on their own canvas, "PR Board — Edit lifts at scale": https://claude.ai/artifact/UqbSnDRKBdKPb1dhNJt4F6 (artboards B1, B2, H1–H3).

(\*\*\*) The Weights and Sessions tabs live on their own canvas, "PR Board — Lift detail tabs": https://claude.ai/artifact/V6Yqyxs9oWdzx81B4HNvEi (artboards T1, T2, T4 and P2 for the pinned tabs; T3 and T5 are open options, P3 and P4 weren't taken).

(\*) Welcome lives on its own canvas, "PR Board — Welcome screen": https://claude.ai/artifact/4LEmYs74GJc5o1A27fPK6j (artboard "D · What happens next"). Its artboard on the v2 canvas didn't survive.

When implementing a screen, Claude reads that artboard's source from the canvas (exact sizes, spacing, colours) rather than working from memory. Screenshots only when something looks off. The canvas is the source of truth: don't copy designs into the repo.
