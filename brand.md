# PR Board — brand

App name: **PR Board** (renamed from "Stange" on 2026-11-29: the German slang meaning and English pronunciation didn't work).
Domain: **prboard.app**.
Store subtitle idea: "PR Board: Percentages, Plates & PRs".
Name story: every CrossFit box has a PR board on the wall. v0 is your personal board; later (v1) an opt-in board with friends' PRs.

## Palette ("Plates on paper", from 2026-12-15)

White pages and light grey cards (Hybrid Heroes' grey since 2026-12-19), ink for type and outlines. Four greys, no more: card, surface a step darker, inactive and muted. The colour comes from the bumper plates, bright like new ones; one red marks the PR. Rep records (2RM, 3RM, 5RM) are white pills with an ink edge in plain words, like a tag ("3RM PR"), so no marker colour competes with the plates or the red. Was "Board on concrete" (concrete wall, whiteboard cards, one marker colour per rep record) until 2026-12-15.

| Token    | Hex       | Use                                                                          |
| -------- | --------- | ---------------------------------------------------------------------------- |
| ink      | `#1A1915` | text, icons, primary buttons, outlines, rep-record pills, wordmark, app icon |
| paper    | `#FFFFFF` | screens, sheets, outlined controls, row lines on cards; text on ink          |
| card     | `#EDEEEF` | cards and fields, no border                                                  |
| muted    | `#5E5D57` | secondary text, labels (6.6:1 on paper, 5.7:1 on card)                       |
| surface  | `#E2E4E5` | pressed states, disabled button, the locked chip; hairlines on the site      |
| inactive | `#B5B4AD` | disabled icons, a switch's off track, a typed value's underline, the bar     |
| pr       | `#C8261B` | marker red: PR badge, PR sheet label (and the 25 kg plate). Nothing else.    |
| error    | `#B42318` | error red: error text, the edge of a refused field, "Delete".                |

**Dark theme** (iPhone, from 2026-12-29; canvas "PR Board — Dark theme", https://claude.ai/artifact/ENyNbwk6y5QzSf5tp72q1s): Hybrid Heroes' dark greys. The app icon and the store stay light. The site has it too (from 2026-12-31): a switch in the header as on hybridheroes.de, which starts from the system's theme and keeps the visitor's pick; its phones then show the app in dark.

| Token    | Dark      | Use                                                                            |
| -------- | --------- | ------------------------------------------------------------------------------ |
| ink      | `#EDEEEF` | as in light                                                                    |
| paper    | `#111212` | screens, text on ink                                                           |
| sheet    | `#171819` | bottom sheets and menus (light: paper)                                         |
| card     | `#1D1F20` | cards on a screen                                                              |
| control  | `#242628` | fields, toggles, a sheet's cards (light: card)                                 |
| muted    | `#8C9296` | secondary text, labels (4.8:1 or more; theirs, `#868C90`, was 4.46 on control) |
| surface  | `#242628` | pressed states, disabled button                                                |
| inactive | `#5A5F62` | as in light, and the iron plates                                               |
| rule     | `#35383A` | lines on a screen and between a card's rows (light: card, and white on it)     |
| pr       | `#E55644` | "New PR" on the PR sheet; the filled badge keeps `#C8261B` with white on it    |
| error    | `#FFBEB3` | as in light                                                                    |

Plate colours in the plate breakdown follow the bumpers on the box floor (IWF): 20 blue `#0052FF`, 15 yellow `#FFE500`, 10 green `#00B140`, 5 white; yellow and white get an ink edge. Change plates are black iron (ink), except the 1.25 in lilac `#D497FE` (from abcdinamo.com's palette, as the 20's blue is), so it reads apart from both the 2.5 and the white 5 (steel grey, hollow and white were tried and didn't fit; options on the canvas "PR Board — 1.25 kg plate colour", https://claude.ai/artifact/83zhwrPsTb19ymm7gwqF2p); never red, which is the PR. The app suggests no 25s (docs/requirements.md), but when the brand shows one it's the PR red. They're data, not brand colours, and live in `src/components/plateLook.ts`. On Lift detail they're numbered chips in the % table, all one height, and the 1RM is drawn loaded on the bar under the big number; the PR sheet draws the new 1RM the same way.

## Website buttons (from 2026-12-17)

As on hybridheroes.de: the main action is an ink pill with white text (48 px high), a secondary one a grey `card` pill with ink text (44 px high). No yellow: the plate colours show on prboard.app only inside the app's own screens (decided 2026-12-17; replaces the 15 kg yellow main button of 2026-12-16). Toggles (one of two or three: "20 kg | 15 kg", "% | kg") sit on a `card` grey track with no outline, the picked option an ink pill with white text (2026-12-19: two outlined toggles in one sheet were a lot of black; a white pick was tried and read weaker).

## Type (from 2026-12-15)

The rebrand moves PR Board closer to a type foundry's specimen: one family, plain and nerdy. Explored on the canvas "PR Board — A little more nerdy" (https://claude.ai/artifact/JEsVePcbdpXLu4s7yuEPD8), page "Rebrand · Plate colours".

- UI: ABC Areal (Dinamo) 400 / 500, and 700 only for the app's name heading the Lifts screen and the number on the PR sheet. Areal has no 600: titles, names, buttons and the numbers that matter (1RM, the % table's kg, sets, stepper values) are Medium 500.
- Secondary: ABC Areal Semi Mono 400, for labels, the % column, dates, units and counts. Same family, so its figures match Areal's. 13 pt minimum (it reads smaller than its size); sentences, errors and links stay Areal. With iOS Bold Text on, it loads Semi Mono 500.
- Licence: Dinamo's free fonts licence (revocable; app use allowed). The files may not go in a public repository or on a public server, and may not be converted to another format: the TTFs sit gitignored in `assets/fonts/` exactly as Dinamo ships them (see the README), and the website gets its WOFF2s at deploy time from the private repo `prboard-fonts`.
- Was General Sans + Fragment Mono until 2026-12-15.
- Wordmark: custom heavy geometric sans from Recraft, used sparingly (splash, onboarding, store).

## Logo

The logo is the PR badge (from 2026-12-04): the mark a lifter sees on a new PR is the brand.

- App icon (from 2026-12-15): white "PR" in Areal Medium, set bottom-left like a type specimen, both letters whole, on full-bleed ink (icon "B" on the rebrand canvas, ink from 2026-12-16). No tilt, no border: iOS and Android apply their own mask; on Android the drawing shrinks into the round safe zone. Rendered from the font by `scripts/render-icons.swift`, not drawn by hand; the site's touch icon and favicon are resized from `assets/icon.png`. Ink is the default; marker red and the other colourways (blue, yellow, green, white, grey) are for a later icon setting, which needs a dependency.
- Sticker (website, store screenshots, social): the same badge with rounded corners, tilted −8°, a white edge and a soft shadow, as if stuck on the box wall.
- `pr-board-wordmark.svg`: wordmark only, no symbol, cropped, `currentColor`.
- Don't use the wordmark as a small element inside screens; the UI stays thin and outlined.

## Icons

- Line style, 24 px grid, one colour, `currentColor`.

## Theme tokens

The table above lives in code in `src/theme.ts` (`colors`). Change both together.
