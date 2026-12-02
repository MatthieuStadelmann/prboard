# PR Board — brand

App name: **PR Board** (renamed from "Stange" on 2026-11-29: the German slang meaning and English pronunciation didn't work).
Domain: **prboard.app**.
Store subtitle idea: "PR Board: Percentages, Plates & PRs".
Name story: every CrossFit box has a PR board on the wall. v0 is your personal board; later (v1) an opt-in board with friends' PRs.

## Palette (v2 "Minimal", warm)

| Token    | Hex       | Use                                    |
| -------- | --------- | -------------------------------------- |
| ink      | `#1A1915` | text, icons, primary buttons, wordmark |
| paper    | `#F2F2ED` | background                             |
| muted    | `#6B6A64` | secondary text, labels                 |
| line     | `#D2D1CA` | card borders, outlined buttons         |
| hairline | `#DEDDD6` | row dividers                           |
| surface  | `#E5E4DE` | filled fields, current-row highlight   |

No accent colour yet. If one is added, it gets one job only (e.g. marking PRs).

## Type

- UI: General Sans 400 / 500 / 600, and 700 only for the app's name heading the Lifts screen (Fontshare, ITF Free Font License v2.0: embedding in the app is allowed; the files may not go in the public repo, so they're gitignored, see the README).
- Labels: Fragment Mono 400 (small monospace labels, % column, dates). It only comes in one weight (SIL OFL, committed).
- Wordmark: custom heavy geometric sans from Recraft, used sparingly (icon, splash, onboarding, store).

## Logo

- `pr-board-wordmark.svg`: wordmark only, no symbol, cropped, `currentColor`.
- App icon: "PR" monogram from the wordmark letters, centred on a full-bleed square (iOS applies the mask). Light: ink on paper. Dark: paper on ink.
- Don't use the wordmark as a small element inside screens; the UI stays thin and outlined.

## Icons

- Line style, 24 px grid, one colour, `currentColor`.

## Theme tokens (for `theme.ts`)

```ts
export const colors = {
  ink: '#1A1915',
  paper: '#F2F2ED',
  muted: '#6B6A64',
  line: '#D2D1CA',
  hairline: '#DEDDD6',
  surface: '#E5E4DE',
} as const;
```
