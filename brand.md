# PR Board — brand

App name: **PR Board** (renamed from "Stange" on 2026-11-29: the German slang meaning and English pronunciation didn't work).
Domain: **prboard.app**.
Store subtitle idea: "PR Board: Percentages, Plates & PRs".
Name story: every CrossFit box has a PR board on the wall. v0 is your personal board; later (v1) an opt-in board with friends' PRs.

## Palette ("Board on concrete", from 2026-12-02)

The app is the PR board on the box wall: whiteboard cards on a concrete wall, marker red for PRs, and one marker per rep record, warmer the closer to the PR: magenta 2RM, violet 3RM, teal 5RM (chosen 2026-12-05; none of them is a plate colour).

| Token       | Hex       | Use                                                           |
| ----------- | --------- | ------------------------------------------------------------- |
| ink         | `#1A1915` | text, icons, primary buttons, wordmark                        |
| wall        | `#E6E6E1` | screen background                                             |
| board       | `#FBFBF8` | cards, sheets, fields, outlined controls; text on ink         |
| muted       | `#5E5D57` | secondary text, labels (4.5:1 on wall and board)              |
| line        | `#D2D1CA` | card borders, outlined buttons                                |
| hairline    | `#E6E6E0` | row dividers inside cards                                     |
| surface     | `#DEDDD7` | filled fields, pressed states, disabled button                |
| inactive    | `#B5B4AD` | disabled stepper icons, onboarding progress                   |
| pr          | `#C8261B` | marker red: PR badge, PR sheet label, the logo. Nothing else. |
| repRecord.2 | `#A8326E` | marker magenta: the 2RM badge. Nothing else.                  |
| repRecord.3 | `#5B3E9E` | marker violet: the 3RM badge. Nothing else.                   |
| repRecord.5 | `#0B5F6B` | marker teal: the 5RM badge. Nothing else.                     |
| error       | `#B42318` | error red: error text, the edge of a refused field.           |

Plate colours in the plate breakdown follow the bumpers on the box floor (IWF): 20 blue, 15 yellow, 10 green, 5 white (outlined). Change plates stay ink. They're data, not brand colours, and stay in `PercentTable.tsx`.

## Type (from 2026-12-15)

The rebrand moves PR Board closer to a type foundry's specimen: one family, plain and nerdy. Explored on the canvas "PR Board — A little more nerdy" (https://claude.ai/artifact/JEsVePcbdpXLu4s7yuEPD8), page "Rebrand · Plate colours".

- UI: ABC Areal (Dinamo) 400 / 500, and 700 only for the app's name heading the Lifts screen and the number on the PR sheet. Areal has no 600: titles, names, buttons and the numbers that matter (1RM, the % table's kg, sets, stepper values) are Medium 500.
- Secondary: ABC Areal Semi Mono 400, for labels, the % column, dates, units and counts. Same family, so its figures match Areal's. 13 pt minimum (it reads smaller than its size); sentences, errors and links stay Areal. With iOS Bold Text on, it loads Semi Mono 500.
- Licence: Dinamo's free fonts licence (revocable; app use allowed). The files may not go in a public repository or on a public server, and may not be converted to another format: the TTFs sit gitignored in `assets/fonts/` exactly as Dinamo ships them (see the README), and the website gets its WOFF2s at deploy time from the private repo `prboard-fonts`.
- Was General Sans + Fragment Mono until 2026-12-15.
- Wordmark: custom heavy geometric sans from Recraft, used sparingly (splash, onboarding, store).

## Logo

The logo is the PR badge (from 2026-12-04): the mark a lifter sees on a new PR is the brand.

- App icon: white "PR" (board `#FBFBF8`, General Sans Bold, glyphs half the icon wide) centred on full-bleed marker red. No tilt, no border: iOS and Android apply their own mask. Rendered from the font by `scripts/render-icons.swift`, not drawn by hand.
- Sticker (website, store screenshots, social): the same badge with rounded corners, tilted −8°, a white edge and a soft shadow, as if stuck on the box wall.
- `pr-board-wordmark.svg`: wordmark only, no symbol, cropped, `currentColor`.
- Don't use the wordmark as a small element inside screens; the UI stays thin and outlined.

## Icons

- Line style, 24 px grid, one colour, `currentColor`.

## Theme tokens

The table above lives in code in `src/theme.ts` (`colors`). Change both together.
