# PR Board — v0 requirements

What the app must do, case by case. `CLAUDE.md` holds the one-line product decisions; this file holds the detail and the edge cases. Matthieu decides; Claude asks the awkward questions and records the answers.

**How to use it:** each section has **Decided** (rules), **Cases** (input → expected, which become `it.each` tables in tests) and **Open questions** (IDs like `L3`). Answer a question by moving it into Decided or Cases. Domain sections come first, because the maths is built first.

## Edge-case checklist

Run every feature through these before calling it specified:

1. **Nothing:** zero, empty list, no 1RM yet, first launch.
2. **One / many:** a single set, a single lift; 20 sets, 30 lifts.
3. **Boundaries:** exactly at a limit (60 % and 95 %, the bar weight, 1 rep vs 2).
4. **Ties:** exactly halfway when rounding; two sets equally heavy; equal to the current 1RM.
5. **Invalid input:** negative, `NaN`, absurdly large (1000 kg), reps = 0.
6. **Rounding and units:** where it rounds, which way, to what step; decimal display (`82.5` vs German `82,5` later).
7. **Time:** today vs past vs future; logging after midnight; two sessions the same day.
8. **Change over time:** editing or deleting something that other data depends on (a session that set a PR).
9. **Interruptions:** app killed mid-flow, back gesture with unsaved input.
10. **Order:** what's first when several items have the same sort key.

## 1. Loads and plates (`src/domain/loads.ts`, `plates.ts`)

**Decided**

- kg only. Bar 20 kg, 15 kg option.
- **Any weight you can load is valid**: that works out to every 0.5 kg (`131`, `131.5`, `132.5`), never `132.6`. Two exceptions next to the bar can't be loaded (they'd need 0.25 per side): bar + 0.5 and bar + 1.5 (`20.5`, `21.5` on the 20 kg bar; `15.5`, `16.5` on the 15).
- Heaviest load: **400 kg** total. Weight steppers stop there.
- Plates: 20, 15, 10, 5, 2.5, 1.25, 1, 0.5 kg, treated as unlimited. **No 25s** for now: the box has them but few people use them (too heavy to handle), so the app never suggests them.
- Collars weigh nothing: the box uses light clips, so the breakdown ignores them.
- The % table rounds to the **nearest 0.5 kg**. An exact half-step goes **down** (`113.25` → `113`, `113.75` → `113.5`): never heavier than the plan when it's a coin toss. Most calculators send halves up; this is a deliberate choice.
- Float noise must not change the result: `75 × 81 %` is exactly `60.75` but computes as `60.75000000000001`; it still goes down to `60.5`.
- If rounding lands on a weight that can't be loaded (bar + 0.5 or bar + 1.5), go **down** to the next loadable one: 1RM 27 × 80 % = 21.6 → `21.5` → `21`.
- **Round first, then plates.** The caller (the % table) rounds the load and raises it to the bar; the plate breakdown only accepts a clean load (a loadable 0.5 kg step, ≥ bar) and fails loudly on anything else, because that's a bug in our code.
- A load below the bar shows the bar and "Empty bar" (from the Lift detail design).
- Breakdown is per side, using the **fewest plates**. "Biggest plate first" is not enough: for 1.5 per side it takes 1.25 and gets stuck on 0.25; the answer is 1 + 0.5.
- Ties (same number of plates): the **heaviest plates win**, compared from the top. 30 per side is 20 + 10, not 15 + 15; 45 per side is 20 + 20 + 5, not 20 + 15 + 10.
- Only the % table shows plates. Logged weights (`112.5 × 3`) never get a breakdown, for now.
- **Strict pull-ups are in v0.** Their weight is **only what's added on the belt** (that's how the box counts it); the app never needs bodyweight. `0` kg = bodyweight only (e.g. the AMRAP set). No bar, so no bar toggle and no per-side breakdown. Its % table rounds to 0.5 kg like the bar (81 % of +20 = +16.2 → `+16`), and a row that rounds to `0` reads **"Bodyweight"**.
- Design gap: the canvas's `MinLiftDetail` still rounds to 2.5 kg and uses 25s. Update it to these rules.

**Cases**

| Input                    | Expected                                               |
| ------------------------ | ------------------------------------------------------ |
| round `60`               | `60`                                                   |
| round `113.4`            | `113.5`                                                |
| round `113.6`            | `113.5`                                                |
| round `113.8`            | `114`                                                  |
| round `113.25`           | `113` (half-step goes down)                            |
| round `113.75`           | `113.5` (half-step goes down)                          |
| 75 × 81 %                | `60.5` (float gives `60.75000000000001`)               |
| round `100 * 0.65`       | `65` (float noise ignored)                             |
| 27 × 80 %, bar 20        | `21` (`21.5` can't be loaded, go down)                 |
| pull-up 81 % of +20      | `+16`                                                  |
| pull-up 1RM +0, any %    | "Bodyweight" (rounds to 0)                             |
| never toggled, 1RM 18    | bar 15                                                 |
| never toggled, 1RM 20    | bar 20                                                 |
| user chose 20, 1RM 18    | bar 20 (choice wins)                                   |
| user chose 15, 1RM 140   | bar 15 (choice wins)                                   |
| pull-up 60 % of +0.5     | `+0.5` (0.3 rounds up)                                 |
| plates for 20, bar 20    | per side `[]` (empty bar)                              |
| plates for 21, bar 20    | per side `[0.5]`                                       |
| plates for 22.5, bar 20  | per side `[1.25]`                                      |
| plates for 23, bar 20    | per side `[1, 0.5]` (biggest-first gets stuck)         |
| plates for 24, bar 20    | per side `[1, 1]`                                      |
| plates for 24.5, bar 20  | per side `[1.25, 1]`                                   |
| plates for 30, bar 15    | per side `[5, 2.5]`                                    |
| plates for 60, bar 20    | per side `[20]`                                        |
| plates for 70, bar 20    | per side `[20, 5]` (tie with 15 + 10)                  |
| plates for 80, bar 20    | per side `[20, 10]` (tie with 15 + 15)                 |
| plates for 110, bar 20   | per side `[20, 20, 5]` (no 25s; tie with 20 + 15 + 10) |
| plates for 113.5, bar 20 | per side `[20, 20, 5, 1.25, 0.5]`                      |
| plates for 131, bar 20   | per side `[20, 20, 15, 0.5]`                           |
| plates for 132.5, bar 20 | per side `[20, 20, 15, 1.25]`                          |
| plates for 400, bar 20   | per side nine 20s + one 10 (the maximum)               |
| plates for 20.5, bar 20  | error: can't be loaded                                 |
| plates for 113.4, bar 20 | error: not a 0.5 kg step (round first)                 |
| plates for 15, bar 20    | error: below the bar                                   |

## 2. 1RM (`src/domain/oneRepMax.ts`)

**Decided**

- Epley: `weight × (1 + reps / 30)`.
- An estimate rounds **down** to 0.5 kg (`117.83` → `117.5`): an estimate is a guess, and rounding it up would flatter you and make every % row too heavy. No setting: the estimate is shown in a stepper, so the user taps + if they disagree.
- 1 rep = **tested**, the weight itself. More reps = **estimated**.
- Reps above 10 count as **10** (Epley, like every formula, falls apart past ~10 reps: 100 × 15 would claim 150). Mostly AMRAP sets. Epley stays: no formula is clearly better below 10, and the cap is what fixes high reps.
- A 1RM is **capped at 400 kg**, tested or estimated (400 × 10 would claim 533). So no % row can go above the 400 kg max.
- A lift can exist without a 1RM; its empty state prompts to set one.
- A lift keeps a **history** of 1RMs (value, tested/estimated, date); the current 1RM is the newest entry. A new PR adds an entry, never overwrites. Enables undo (**P5**) and, later, progress charts and share cards.
- Steppers make bad input impossible: reps start at **1**, weight at **15** (the lightest bar), or **0** for pull-ups (bodyweight). The estimate function throws on anything else, with a clear message (`weight below the lightest bar: 12`); that's a bug in our code, never shown to the user. Logging a missed lift (0 reps) is **S4**.

**Cases**

| Input               | Expected                                                        |
| ------------------- | --------------------------------------------------------------- |
| 140 kg × 1          | `{ kg: 140, source: 'tested' }`                                 |
| 100 kg × 5          | `{ kg: 116.5, source: 'estimated' }` (116.67, down)             |
| 101 kg × 5          | `{ kg: 117.5, source: 'estimated' }` (117.83, down, not 118)    |
| 100 kg × 10         | `{ kg: 133, source: 'estimated' }` (133.33, down)               |
| 100 kg × 15         | `{ kg: 133, source: 'estimated' }` (capped at 10 reps, not 150) |
| 400 kg × 10         | `{ kg: 400, source: 'estimated' }` (533, capped at 400)         |
| pull-up +0 × 8      | `{ kg: 0, source: 'estimated' }` (bodyweight)                   |
| 12 kg × 5 (barbell) | error: below the lightest bar                                   |
| 100 kg × 0          | error: reps below 1                                             |

**Open questions**

- **O5** "Newest" by the date it was set, or by when it was entered? They differ for a backdated session (see **P6**), and two entries can share a date.

## 3. % table (`src/domain/percentTable.ts`)

**Decided**

- Rows 60, 65, … 95 % (8 rows), each with kg and plates per side.
- Based on the **current** 1RM (the newest, tested or estimated). The header says which: "Tested 12 Nov" / "Estimated 29 Nov". No other styling for estimates.
- Rows that land on the same weight are **all shown**, for now (no merging). Happens with a light 1RM on the 20 kg bar, and small pull-up weights.
- Bar toggle is **remembered per lift**. A lift the user has never toggled defaults to the **15 kg bar when its 1RM is below 20**, else 20. Once the user toggles it, **their choice wins** for that lift, whatever the 1RM does later. Pull-ups have no toggle.

**Cases**

| Input                    | Expected rows 60 → 95 %                              |
| ------------------------ | ---------------------------------------------------- |
| 1RM 25, bar 20           | 20, 20, 20, 20, 20 (all "Empty bar"), 21, 22.5, 23.5 |
| 1RM 25, bar 20, 95 % row | 23.5, per side `[1.25, 0.5]`                         |
| pull-up 1RM +5           | +3, +3, +3.5, +3.5, +4, +4, +4.5, +4.5               |
| pull-up 1RM +0           | "Bodyweight" on every row                            |

## 4. Log session

**Decided**

- Logged after class, from memory: see the product principles in `CLAUDE.md`.
- **The app stores only what was done**: per set, weight and reps. The plan (%, % ranges, RPE targets, the 12-week cycle) lives on the box's website; the app uses it only to pre-fill weights, then forgets it.
- Schemes: "Sets × reps @ %" (pre-fills every set with the computed weight) and "Build to heavy" (reps 1 / 2 / 3 / 5).
- Fields: scheme, sets, note, date (default today).
- Real board (week 10 of 12, CYML: choose your main lift):
  `Set 1: 5 reps (RPE 8, 81–83 % of 1RM) · Set 2: 5 reps · Set 3: AMRAP`. Targets mix RPE and a % range; the last set is often AMRAP.

**Open questions**

- **S1** One lift per session, or several (a class that does back squat then a clean complex)?
- **S2** "Sets × reps @ %" on a lift with no 1RM: disabled, or enter weights by hand?
- **S3** "Build to heavy": how many sets pre-filled, with what weights? Or does the user add sets one by one?
- **S4** A missed rep (planned 3, got 2): just edit reps, or record it as a miss?
- **S5** Class at 19:00, logging at 00:30: is the default date "today" (wrong day) or the class day?
- **S6** Past dates: allowed. Future dates: allowed?
- **S7** Two sessions for the same lift on the same day: allowed, merged, or warned?
- **S8** Edit or delete a saved session in v0? If yes, see **P5**.
- **S9** Back gesture with unsaved sets: discard silently, keep a draft, or ask? (Sheets have no Cancel button.)
- **S10** Pre-filling from the board: "81–83 %" of 140 is 113.4–116.2 kg. Pre-fill the low end, middle, high end, or show the range? And from "RPE 8" alone (no %)? Design options A/B are on the canvas (`MinLogSessionRpePlan`, `MinLogSessionRpeFelt`), still drawn with one target per session.
- **S11** AMRAP: store a flag on the set (`isAmrap`) so PR detection knows it went to failure? See **O2** (AMRAP 5 planned, 14 done).
- **S12** Store the RPE the set _felt_ like (optional, per set)? It's what was done, not the plan, so it fits the rule above. Feeds **P1**.
- **S13** Are all sets at the same weight (pre-fill once), or do people go up between sets?

## 5. PR detection

**Decided**

- On save: if a set beats the current 1RM (tested or estimated), offer to update it.

**Open questions**

- **P1** "Beats" by what? A single's weight only, or also a multi-rep set's Epley estimate (3 × 100 kg → est. 110)?
- **P2** Equal to the current 1RM: PR or not?
- **P3** Several sets beat it: offer only the best one?
- **P4** Can an _estimated_ value replace a _tested_ 1RM? (Est. 142 vs tested 140.)
- **P5** Deleting the session that set the PR: does the 1RM go back to the previous one?
- **P6** Backdated session that beats a 1RM set _later_: PR or not?
- **P7** User declines the offer: asked again next time a set beats it?
- **P8** First session on a lift with no 1RM: offer it as the first 1RM?

## 6. Onboarding

**Decided**

- Welcome → pick lifts → set 1RMs (with "estimate from a set").

**Open questions**

- **B1** Which lifts are offered? Fixed list, and can users add their own in v0?
- **B2** Picking zero lifts: allowed?
- **B3** Skip setting a 1RM for some lifts: allowed (a lift can exist without one), but where is the skip?
- **B4** App killed halfway through: resume, or start over?
- **B5** Shown once ever? What if the user later removes every lift?

## 7. Lifts list and lift detail

**Decided**

- List shows each lift's 1RM and tested/estimated, most recently used first.
- Detail: % table, bar 20/15 toggle, last 3 sessions.

**Open questions**

- **D1** "Recently used" means logged, or also just opened? Never-used lifts: in what order?
- **D2** Add, rename or remove lifts after onboarding: in v0?
- **D3** Removing a lift with sessions: soft delete, and do its sessions vanish from export?
- **D4** Last sessions with fewer than 3: show what's there, or show an empty row?
- **D5** Each session line shows one set (design: "112.5 × 3"). Which one: the heaviest? The last?

## 8. Data and export

**Decided**

- Local-first storage and the sync-ready schema: see the product principles in `CLAUDE.md`.
- CSV export.

**Open questions**

- **E1** CSV: one row per set or per session? Which columns? Soft-deleted rows left out?
- **E2** Session date stored as a calendar date (`2026-11-29`) or a timestamp? (Matters for **S5** and time zones when travelling.)
- **E3** Losing the phone loses the data. Is the iOS/Android device backup enough for v0, or is export the backup?
