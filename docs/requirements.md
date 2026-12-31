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
- **The app rounds what it suggests, never what you did** (decided 2026-12-03). A **suggested** weight is one computed from a %: the % table rows and the Log session pre-fill. Everything you type or log (1RMs, set weights) keeps the fine step above, and PRs, Sessions and the chart use it as logged.
- **A suggestion never asks for a plate smaller than a 1.25.** On the bar that is the **nearest 2.5 kg** (a 1.25 each side); on the belt (pull-ups) the **nearest 1.25 kg** (one plate). So the % table never shows the 1 or the 0.5, and never more than two change plates per side (2.5 and 1.25). Why: 0.5 kg was false precision on a 1RM that moves 2 % from day to day, and it cost up to four change plates per side (100.5 → `20 · 15 · 2.5 · 1.25 · 1 · 0.5`). Every app we could check rounds to 2.5 kg or coarser.
- An exact midpoint goes **down** (`116.25` → `115`, on the 0.5 kg step `113.25` → `113`): never heavier than the plan when it's a coin toss. Most calculators send halves up; this is a deliberate choice.
- Float noise must not change the result: a load that is exactly on a midpoint but computes as `…000000001` still goes down.
- **A suggestion is never heavier than the 1RM** (decided 2026-12-03). If rounding lands above it, the suggestion is the 1RM itself: 139 @ 100 % → `139`, not `140` (saved untouched, `140` would be a PR nobody lifted). If that 1RM can't be loaded (bar + 0.5, bar + 1.5), 0.5 below it. The bar still wins when the 1RM is below it (user chose 20, 1RM 18 → bar 20). Suggestions only go up to 100 %.
- A suggested barbell load is a multiple of 2.5 or the 1RM, so it can always be loaded: the two exceptions next to the bar only concern typed weights.
- **Round first, then plates.** The caller (the % table) rounds the load and raises it to the bar; the plate breakdown only accepts a clean load (a loadable 0.5 kg step, ≥ bar) and fails loudly on anything else, because that's a bug in our code.
- A load below the bar shows the bar and "Empty bar" (from the Lift detail design).
- Breakdown is per side, using the **fewest plates**. "Biggest plate first" is not enough: for 1.5 per side it takes 1.25 and gets stuck on 0.25; the answer is 1 + 0.5.
- Ties (same number of plates): the **heaviest plates win**, compared from the top. 30 per side is 20 + 10, not 15 + 15; 45 per side is 20 + 20 + 5, not 20 + 15 + 10.
- Only the % table shows plates. Logged weights (`112.5 × 3`) never get a breakdown, for now.
- **Strict pull-ups are in v0.** Their weight, logged and as a 1RM, is **only what's added on the belt**; estimates and percentages count the bodyweight too (sections 2 and 3). `0` kg = bodyweight only (e.g. the AMRAP set). No bar, so no bar toggle and no per-side breakdown.
- **Nothing on the belt is "0 kg", never the word "Bodyweight"** (decided 2026-12-27, replaces the word of 2026-12-14). The Set 1RM sheet said it three times ("use bodyweight", the big 1RM, "Save Bodyweight"), at number size it shouted, and it sounded like the app knew what you weigh. As a number it needs no exception: Lift detail, the Lifts list and the PR sheet show "0 kg" like any 1RM, a set reads "0 × 12".
- **No "+" on pull-up weights** (decided 2026-12-14): the app shows a pull-up weight as plain kilos, `20 kg`, everywhere (Lifts list, % table, Log session, Sessions, PR sheet, chart). Where the screen doesn't already say so, a few words say it's on the belt: "Weight on the belt only." on the Set 1RM sheet, "kg on belt" over the table, "kg on belt" over the Log session weights. The Lifts list stays plain ("Strict Pull-Up 20 kg"): you typed that number, and "on the belt" on every visit is noise. This file still writes `+20` for a pull-up weight, to tell it from a barbell's; the app shows `20`.
- **Pull-up weights move in quarter kilos** (decided 2026-12-03, built 2026-12-29): people hang a single 1.25 on the belt, so `+1.25`, `+3.75`, `+16.25` can be typed, stepped to and logged. `+0.25` and `+0.75` can't (no plate makes them). Barbell lifts stay on 0.5 kg: the bar doubles every plate. The rule follows the equipment, not the lift: a later belt lift (dips) gets the same.
- **− and + on a pull-up set move by one 1.25 plate** (L1, 2026-12-29), to the next whole number of plates: from a typed 16 (a kettlebell), 16.25 or 15. Under one plate, − goes to 0. Anything between is typed. The estimate still rounds down to 0.5 kg (L2): finer would pretend to know more than it does.
- Design gap: the canvas's `MinLiftDetail` uses 25s. Update it to these rules.

**Cases**

| Input                    | Expected                                               |
| ------------------------ | ------------------------------------------------------ |
| round `60`               | `60`                                                   |
| round `113.4`            | `113.5`                                                |
| round `113.6`            | `113.5`                                                |
| round `113.8`            | `114`                                                  |
| round `113.25`           | `113` (half-step goes down)                            |
| round `113.75`           | `113.5` (half-step goes down)                          |
| round `100 * 0.65`       | `65` (float noise ignored)                             |
| 139 × 100 %, bar 20      | `139` (140 would beat the 1RM)                         |
| 116.5 × 100 %, bar 20    | `116.5` (117.5 would beat the 1RM)                     |
| 21.5 × 100 %, bar 20     | `21` (21.5 can't be loaded)                            |
| 140 × 81 %, bar 20       | `112.5` (113.4, nearest 2.5)                           |
| 140 × 82 %, bar 20       | `115` (114.8)                                          |
| 155 × 75 %, bar 20       | `115` (116.25 is a midpoint: down)                     |
| 155 × 65 %, bar 20       | `100` (100.75), per side `[20, 20]`                    |
| 27 × 80 %, bar 20        | `22.5` (21.6)                                          |
| 25 × 60 %, bar 20        | `20` (15, raised to the bar)                           |
| never toggled, 1RM 18    | bar 15                                                 |
| never toggled, 1RM 20    | bar 20                                                 |
| user chose 20, 1RM 18    | bar 20 (choice wins)                                   |
| user chose 15, 1RM 140   | bar 15 (choice wins)                                   |
| pull-up typed 1.25       | `+1.25` (one plate on the belt)                        |
| pull-up typed 0.75       | "No plate makes that weight", not kept                 |
| pull-up at 2, − / +      | `+1.25` / `+2.5`                                       |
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
- **The Set 1RM sheet is one form: your best set** (decided 2026-12-14, canvas "PR Board — Estimate from a set", option D). "Your best set": the weight (number pad) × reps (stepper, 1 to 8, starts at 1). Under a line, the result, which keeps its place so the sheet doesn't jump when the reps change: 1 rep → "Tested 1RM" and the weight; 2 to 8 → "Estimated 1RM" in a stepper to nudge, with "A guess from 5 reps, rounded down. Use − and + if it feels off." Nothing typed: "1RM —" and "Type your heaviest single, or a set of up to 8 reps and PR Board estimates your 1RM." This replaces the "I know my 1RM" / "Estimate from a set" switch: a typed 1RM was already a set of 1, and the estimate (a bare `+5.5` from 5 × 3, top right, above the set it came from) read as a number nobody typed. Tried on the canvas: a label on the old layout (still read bottom up) and a big result number (too loud for a form).- **The Set 1RM sheet is one form: your best set** (decided 2026-12-14, canvas "PR Board — Estimate from a set", option D). "Your best set": the weight (number pad) × reps (stepper, 1 to 8, starts at 1). Under a line, the result, which keeps its place so the sheet doesn't jump when the reps change: 1 rep → "Tested 1RM" and the weight; 2 to 8 → "Estimated 1RM" in a stepper to nudge, with "A guess from 5 reps, rounded down. Use − and + if it feels off." Nothing typed: "1RM —" and "Type your heaviest single, or a set of up to 8 reps and PR Board estimates your 1RM." This replaces the "I know my 1RM" / "Estimate from a set" switch: a typed 1RM was already a set of 1, and the estimate (a bare `+5.5` from 5 × 3, top right, above the set it came from) read as a number nobody typed. Tried on the canvas: a label on the old layout (still read bottom up) and a big result number (too loud for a form).
- **The Set 1RM sheet leads with what to type, and doesn't jump** (decided 2026-12-18, canvas "PR Board — Estimate from a set", H; replaces the labels and hints above). Top to bottom: the lift as the title ("Back Squat"), then one line that never changes, "Type a single or a set of up to 8 reps." (one line on the phone, 2026-12-27), the set (weight × reps), and the 1RM big in a grey card, "1RM" over it, as on the AMRAP sheet. A single shows the weight; 2 to 8 reps show the estimate between round − and +, whose room is kept at 1 rep, so nothing moves when the reps change. The button says the kilos, "Save 140 kg" ("Save 1RM" while nothing is typed). Why: "Your 1RM", then "Your best set", then "Tested 1RM" named one thing three times, and the result row and the hint changed height between 1 and 2 reps.
  - **No "tested" or "estimated" on the sheet**, and no hint under the 1RM ("A guess from 5 reps, rounded down…" is gone; − and + say it can be nudged). The rule doesn't change: a single is saved as tested and counts as your PR (P17, kept 2026-12-18: a logged 135 × 1 under a typed 140 does nothing), more reps are saved as estimated. Lift detail still says "Tested 12 Nov" / "Estimated 29 Nov".
  - **Pull-ups** ask for the bodyweight under the belt line, "80 kg bodyweight" (2026-12-27), filled in from last time. Save waits for it, a single included: the % table needs it.
- **Pull-up estimates count the bodyweight** (P9, decided 2026-12-27; was the belt only, with a note that it guesses low): `(bodyweight + belt) × (1 + reps / 30) − bodyweight`, rounded down to 0.5 kg. So pull-ups work like every other lift: any set of up to 8 reps gives a 1RM. This is what calculators and studies use, and it's about right on average, but no study was found that tests it on 3 to 8 reps: for one person expect about 6 kg either way (our own calculation, from Sánchez-Moreno 2017). − and + are there for that, as on a barbell. Tried the same day and dropped: no 1RM from sets at 0 kg, and singles only (both simpler, but pull-ups then behaved unlike the other lifts). Not known = no estimate, only a single counts.
- **The bodyweight is one number for the whole app, 30 to 250 kg**, asked where it's first needed: the Set 1RM sheet, or a pull-up log (section 4). Changed later in the pull-ups' settings sheet (section 7), or on Set 1RM. A new one changes the next estimates and the % table; saved 1RMs never change. It moves to app settings once that screen exists.
- **No estimate above 8 reps** (decided 2026-12-12, was 10). Epley, like every formula, falls apart at high reps (100 × 15 would claim 150), and is usually trusted up to about 8, so a set of 9+ reps (mostly AMRAPs) gives no estimate at all: it's still logged, it just never becomes a 1RM. Epley stays: no formula is clearly better below that. On the Set 1RM sheet the reps stepper goes from 1 to 8.
- **Olympic lifts: only a single gives a 1RM** (decided 2026-12-29). Snatch, Power Snatch, Clean, Power Clean, Clean & Jerk, Jerk and Overhead Squat never get an estimate. Why: technique and breath hold back a longer set, lifters vary a lot, and no study was found that tests Epley on these lifts. Turned down: up to 3 reps, and up to 8 like the other lifts (what Strong and StrengthLog seem to do: their help pages name no exception). The rule follows the lift's category, Olympic (section 7), not a list of names.
  - **Set 1RM asks for the weight only**, no reps. The line under the lift's name says why: "Type your heaviest single. Longer sets don't predict an Olympic lift's 1RM well."
  - **Lift detail with no 1RM** says a first log needs a single too: "Set one to see your percentages and plates. Or log a single and PR Board offers it as your 1RM."
  - **A first log without a single offers nothing** (70 × 3): it's saved, and the lift stays in kg (section 4) until there's a single.
  - **An AMRAP never brings the "1RM may be too low" sheet** (section 5): there is no estimate to offer. The switch stays, it still marks the set.
  - Rep records (2, 3 and 5 reps) work as on every lift: real kilos, no formula.
- A 1RM is **capped at 400 kg**, tested or estimated (400 × 8 would claim 506). So no % row can go above the 400 kg max.
- A lift can exist without a 1RM. Its empty state on Lift detail offers both ways to get one: "Set 1RM" (a single, or a set of up to 8 reps), or a first log (section 5, **P8**): "Set one to see your percentages and plates. Don't know it? Log a session and PR Board offers one from your sets."
- A lift keeps a **history** of 1RMs (value, tested/estimated, date); the current 1RM is the **last entry saved** (not the latest date: a backdated PR, **P6**, is dated in the past but still current; two entries on the same date are no problem). A new PR adds an entry, never overwrites. Enables undo (**P5**) and, later, progress charts and share cards.
- Steppers make bad input impossible: reps start at **1**, weight at **15** (the lightest bar), or **0** for pull-ups (bodyweight). The estimate function throws on anything else, with a clear message (`weight below the lightest bar: 12`); that's a bug in our code, never shown to the user. A **failed attempt** (150 × 0) is not logged: the app stores only what was done; "missed 150" goes in the note.
- **Typing a weight** (the set's weight on the Set 1RM sheet): a **number pad**, since a 0.5 stepper is 280 taps to 140. On leaving the field it's rounded to 0.5 like a load (132.7 → 132.5), then checked: above 400 shows "Max 400 kg", below 15 on a barbell shows "The lightest bar is 15 kg", and the value isn't kept. 0 is fine on pull-ups (bodyweight). Empty = no 1RM. **"Save 1RM" works as soon as something is typed** (decided 2026-12-06): tapping it checks the value, so 500 shows "Max 400 kg" and the sheet stays open, instead of a greyed button that never says why. Tapping the sheet outside the field closes the number pad (it has no Done key). Steppers stay for nudging: per-set weight (which can also be typed, section 4) and reps, reps for an estimate (1 to 8), and the estimate itself.

**Cases**

| Input                                | Expected                                                     |
| ------------------------------------ | ------------------------------------------------------------ |
| 140 kg × 1                           | `{ kg: 140, source: 'tested' }`                              |
| 100 kg × 5                           | `{ kg: 116.5, source: 'estimated' }` (116.67, down)          |
| 101 kg × 5                           | `{ kg: 117.5, source: 'estimated' }` (117.83, down, not 118) |
| 100 kg × 8                           | `{ kg: 126.5, source: 'estimated' }` (126.67, down)          |
| 100 kg × 9                           | no estimate (`null`): above 8 reps                           |
| 80 kg × 1 snatch                     | `{ kg: 80, source: 'tested' }`                               |
| 70 kg × 3 snatch                     | no estimate (`null`): Olympic lift                           |
| 400 kg × 8                           | `{ kg: 400, source: 'estimated' }` (506, capped at 400)      |
| pull-up +0 × 1                       | `{ kg: 0, source: 'tested' }` (bodyweight)                   |
| pull-up +0 × 5, 80 kg                | `{ kg: 13, source: 'estimated' }` (93.33 − 80, down)         |
| pull-up +5 × 3, 80 kg                | `{ kg: 13.5, source: 'estimated' }` (93.5 − 80)              |
| pull-up +5 × 3, bodyweight not known | no estimate (`null`)                                         |
| 12 kg × 5 (barbell)                  | error: below the lightest bar                                |
| 100 kg × 0                           | error: reps below 1                                          |
| typed 132.7                          | 132.5                                                        |
| typed 132.75                         | 132.5 (half-step goes down, like a load)                     |
| typed 14.8 barbell                   | 15 (rounded first, then checked)                             |
| typed 500                            | "Max 400 kg", not kept                                       |
| typed 10 barbell                     | "The lightest bar is 15 kg", not kept                        |
| typed 0 pull-up                      | 0 (bodyweight)                                               |

## 3. % table (`src/domain/percentTable.ts`)

**Decided**

- Rows 60, 65, … 95 % (8 rows), each with kg and plates per side.
- Based on the **current** 1RM (the newest, tested or estimated). The header says which: "Tested 12 Nov" / "Estimated 29 Nov". No other styling for estimates.
- Rows that land on the same weight are **merged into one row with a % range** (decided 2026-12-14, was "all shown"): a light 1RM on the 20 kg bar read "Empty bar" six times, now "60–85% 20 Empty bar". The loads only go up the table, so equal rows are always neighbours. VoiceOver reads "60 to 85%, 20 kg, empty bar".
- **Pull-ups have two tables, and the 1RM decides which** (decided 2026-12-29: with a small 1RM the % table read 0 kg on every row). In both the % is of **bodyweight + belt**, and a line under the table says so: "Percentages count your bodyweight (80 kg) and the belt."
  - **80 % puts weight on the belt → the % table**, like a barbell lift, the load to the nearest 1.25 kg (one plate): +50 at 100 kg is 150 in all, 80 % is 120, so 20 on the belt. That's from a 1RM of about a quarter of the bodyweight. Log session has its % too.
  - **80 % is 0 kg → the weights**: what you can hang on the belt, lightest first, each with how heavy it is, "2.5 97%". With +5 at 80 kg every % was 0, while 1.25, 2.5 and 3.75 were all there to lift. Steps of 1.25 up to a 1RM of 12.5, then 2.5, 5…, never more than 11 rows. The last row is the 1RM, the only one that says 100 %. Log session is in kg only, and an older log saved with a % reopens in kg.
  - Tried and dropped: the weights for everyone. At +50 it jumped by 10 kg, and "80 %" was nowhere to read.
- **No bodyweight yet: a card instead of the table**, "Add your bodyweight. Pull-up percentages count your bodyweight and the belt together.", with a button to the settings sheet. For 1RMs saved before the app asked, or a single logged without it.
- Bar toggle is **remembered per lift**. A lift the user has never toggled defaults to the **15 kg bar when its 1RM is below 20**, else 20. Once the user toggles it, **their choice wins** for that lift, whatever the 1RM does later. Pull-ups have no toggle. The toggle lives in the lift settings sheet (section 7).

**Cases**

| Input                    | Expected rows 60 → 95 %                                              |
| ------------------------ | -------------------------------------------------------------------- |
| 1RM 25, bar 20           | 60–85%: 20 ("Empty bar"); 90–95%: 22.5                               |
| 1RM 25, bar 20, 95 % row | 22.5, per side `[1.25]` (23.75 is a midpoint: down)                  |
| 1RM 155, bar 20          | 92.5, 100, 107.5, 115, 125, 132.5, 140, 147.5                        |
| pull-up +20 at 80 kg     | 0: 80%; 2.5: 83%; 5: 85%; … 17.5: 98%; 20: 100%                      |
| pull-up +5 at 80 kg      | 0: 94%; 1.25: 96%; 2.5: 97%; 3.75: 99%; 5: 100%                      |
| pull-up +50 at 100 kg    | 60–65%: 0; 70%: 5; 75%: 12.5; 80%: 20; 85%: 27.5; 90%: 35; 95%: 42.5 |

## 4. Log session

**Decided**

- Logged after class, from memory: see the product principles in `CLAUDE.md`.
- **The app stores what was done**: per set, weight and reps, **plus the % you picked** (decided 2026-12-03). The rest of the plan (% ranges, RPE targets, the 12-week cycle) lives on the box's website; the app uses it only to pre-fill weights, then forgets it.
- **The saved % is the plan, the sets are what you did.** Changing a set never changes it, even when every set is changed by hand (3 × 5 @ 81 % of 140, all sets to 120 → still 81 %). A log with no 1RM (kg box) saves no %. An old % on a lift that has no percentages now (no 1RM, or a small pull-up one) stays until the kg box gives every set another weight. Why: worked back from the first set, the % drifts: 112.5 of 140 reads 80 % though you picked 81 (two % give the same 2.5 kg suggestion), and every reopened log drifts once the 1RM changes.
  - Reopening shows the saved %. **A log with no saved % is a kg log and reopens in kg** (decided 2026-12-06). The earlier rule (work a % back from the first set for logs saved before the % was stored) is gone: no such log reached a phone, and it would show a kg log as "82 %".
  - Reopening a log whose lift has no 1RM any more (no stepper): saving keeps the % it had.
  - Changing only the % is a change: leaving asks "Discard this log?", and saving keeps the log's PR, like a note fix.
- One scheme in v0: **"Sets × reps @ %"** (pre-fills every set with the computed weight), **or the same in kg** (below). "Build to heavy" is **not in v0** (later): a build is logged in kg with typed set weights (decided 2026-12-06: 90 × 3, 100 × 3, 105 × 2 is about eight taps, and builds rarely go up by the same step). Design gap: the canvas `MinLogSession` still has the Build to heavy toggle.
- **"%" or "kg"** (decided 2026-12-06, S2, from logging the box's Christmas workout on 6 Dec). Not every log is a % of the 1RM: a special class, or lifting at a regular gym where nobody prescribes one. A switch next to the scheme picks how the weight is set: **"%"** (the % stepper) or **"kg"** (the typed kg box below). A kg log saves no %. The label was "@ %" at first, then "% of 1RM"; renamed 2026-12-07 to "%", a unit pick like "Bar 20 | 15" (the "@" was cryptic, "% of 1RM" lopsided next to "kg"). **"1RM 140 kg" sits beside the switch, in both modes** (decided 2026-12-27): which 1RM the % is of, for when the weights look off. It replaces "81% of 140 kg" under the scheme, which showed in "%" only, so switching moved the sets. A refused kg box weight shows its reason under the box, like a set's.
  - **Log session opens in "%"** when the lift has a 1RM, every time: the app is built for the box, where most logs are %. A lift with no 1RM has no % and is always in kg (no switch).
  - **Switching moves nothing on the screen** (decided 2026-12-27): only the third box changes.
  - **Switching keeps the sets, both ways.** "%" → kg: the box shows the weight the % gave (87.5) and nothing moves. kg → "%": the sets stay until the % stepper is touched, which refills them as always. A stray tap never loses typed weights; the % shown may not match the sets, as after any hand edit.
  - Switching is a change: leaving asks "Discard this log?".
- **One lift per log.** Opened from that lift's detail screen; a class with a main lift and pull-ups is two quick logs.
- **Naming:** a **log** is one lift on one day with its sets. **Workout** is kept for a whole class (several lifts, the WOD) if that comes later: logs would then get an optional link to it. Screen wording ("Log session", "Sessions") is decided per screen in `strings.ts`.
- **The kg box** (kg mode, and always for a lift with **no 1RM** or a small pull-up 1RM, section 3): one weight typed on the number pad that fills every set; it starts at the bar (0 for pull-ups) for a lift with no 1RM. A first log of a lift with no 1RM can become its first 1RM (**P8**).
- **A pull-up log asks for the bodyweight until it's known**, new or edited (2026-12-27), under the sets: "Your 1RM and percentages need your bodyweight". Optional: without it the log saves, and only a single can offer a 1RM. Edited too, because new sets are checked for a 1RM again (section 5): without a bodyweight an old estimate would go and nothing would replace it.
  - **The sets follow the box as you type**, so Save straight from the number pad saves what's shown. Only a real change refills: focusing the box and leaving it changes nothing, so hand-edited sets survive.
  - A text that isn't a weight yet ("1" on the way to "140") changes nothing. Leaving the box (or tapping Save) rounds it and checks it like any typed weight (section 2); a refused weight shows the error, the box (and the sets) go back to the weight it showed before typing, and Save stops so the user sees it. Not the 50 applied on the way to 500 (decided 2026-12-07: a typo shouldn't leave a weight nobody meant).
- **Each set's weight and reps can be changed** on its own. A missed rep is just fewer reps (planned 5, got 4 → log 4); no "miss" marker, since the plan isn't stored. Design gap: editing reps per set needs work on the canvas.
  - **A set's weight can be typed** (decided 2026-12-06, S2): tapping it opens the number pad; − + stay beside it for small changes. It follows what's typed and is checked like any typed weight (section 2): leaving it rounds it to 0.5; a refused weight (500) shows the reason under the set, goes back to the weight it had before typing, and Save stops so the user sees it, as for the kg box. Pull-ups type the weight on the belt ("16" shows "16", under "kg on belt").
  - **Sets, reps and % can be typed too** (decided 2026-12-27; reps and % were stepper only): the scheme's Sets, Reps and %, and each set's reps. Tapping the number opens the number pad and selects it; − + stay beside it. The log follows what's typed. A number out of range (sets 1 to 10, reps 1 to 30, % 30 to 100) says the range ("1 to 30 reps"), the log goes back to what it was before typing, hand-edited sets included, and Save stops so the user sees it. Not the 9 on the way to 99. An emptied field changes nothing. On a saved log with no other change, "Save changes" isn't greyed while such a number is on screen, so tapping it says why.
  - **What's typed is worked out from the log as it was when typing began**: "10" sets passes through "1" without losing the sets changed by hand.
  - No "Next" key over the number pad to hop between fields: offered and not taken (2026-12-27).
  - **A kg log counts for PRs like any other**: 105 × 2 can be a 2RM PR, a single a 1RM PR.
- Fields: scheme, sets, note, date (default today).
- **A note is at most 30 characters** (decided 2026-12-18): it fits on one Sessions row next to a record's pill (section 7), "Worked up to a heavy single." is 28. The field stops taking letters at 30 (a paste is cut); "24 / 30" shows next to "Note" from 20 characters. A note saved longer before the limit stays as it is until it's edited.
- **A log has at least one set**: Save is disabled until there is one. A skipped day isn't logged (no note-only logs).
- The date defaults to **today**, even after midnight (logging Monday's class at 00:30 shows Tuesday); the user fixes it with the date button. No time-of-day magic. Past dates are allowed; **future dates are not** (the date picker stops at today).
- Two logs of the same lift on the same day are **allowed**, no warning.
- A saved log can be **edited and deleted** (that's how a duplicate or a typo gets fixed). Editing or deleting a log that set a PR: see **P5**.
- **"Save changes" is greyed until something changed** (decided 2026-12-27), by the same rule as "Discard this log?" below; undoing the change greys it again. A new log can be saved as pre-filled: that's the point of the scheme. The other sheets don't need the rule: Set 1RM opens empty and waits for a weight (section 2), the PR and AMRAP sheets offer a number to save as it is, lift settings save on tap.
- **"Delete log" sits at the end of the edit form, above the pinned Save** (decided 2026-12-14, after testing on a phone): a centred text button in error red with a trash icon, 32 px below the note. Before, an outlined pill under the note read as one more field. Not under Save: Save is pinned, so Delete would be always on screen and a thumb away from the main button. Not in the top bar: the date button is there. As in iOS Calendar and Contacts.
- Leaving with unsaved changes (back gesture, back button) **asks first**: "Discard this log?" Discard / Keep editing. No question if nothing was changed. No drafts in v0: if the app is killed, the unsaved log is lost.
- The **% stepper moves in 1 % steps** (the design's 5 % steps can't reach 81). Two neighbouring % can give the same weight (140 @ 82 % and 83 % are both 115): the pre-fill is a suggestion on the 2.5 kg step (section 1), and those really are the same bar. A board range ("81–83 %") is not entered: the user picks one number. **RPE alone** (no %) pre-fills nothing: the user sets the weight by hand. Design gap: the canvas stepper uses 5 % steps.
- **A set can be marked AMRAP** (decided 2026-12-12, replaces "no AMRAP marker"). The marker says the set was a max effort, which is what makes it a fair 1RM signal (section 5).
  - **"AMRAP" shows after the set on a Sessions row when that set is the AMRAP** ("95 × 9 AMRAP", mono, small, muted; decided 2026-12-12, seen in the simulator), and on the set's toggle in the log. Nothing on the progress chart for now: its point already says × 9.
  - **One switch, "Last set AMRAP"**, under the sets (decided 2026-12-12, canvas "PR Board — AMRAP"). Only the last set can be AMRAP: at the box it always is (2 × 5 then AMRAP; pull-ups weighted, then AMRAP bodyweight). On, the last set's name reads "AMRAP" instead of "Set 3". Tried and dropped: tapping a set's name (nothing says it can be tapped, under 44 pt) and a chip on every set ("AMRAP" on every row, and still under 44 pt). The marker is still stored per set (`isAmrap`), so another set can be marked later without a migration.
  - **The switch starts on when the lift's previous log ended on an AMRAP** (decided 2026-12-12). "Previous" is the latest in Sessions order (by date, then saved last), so a backdated log doesn't reset it. Zero taps during a cycle, and it follows the box's pattern by itself. The first log of a lift starts off. A wrong marker does little harm: a normal 5 at 85 % never warns. Adding or removing sets moves the marker to the new last set (3 sets → 4: set 4 is AMRAP). A reopened log shows what was saved.
- **No felt RPE** per set in v0: "felt like a 9" goes in the note. Canvas option B (`MinLogSessionRpeFelt`) is parked for later.
- **Every set is filled with the same weight.** Changing the **%** refills every set's weight, including ones edited by hand; reps stay as they are. Changing **one set** changes only that set (112.5 → 114 on set 1 leaves sets 2 and 3 at 112.5). Pull-ups "weighted, then AMRAP bodyweight": set the % or the weight, then put the last set to 0.
- Real board (week 10 of 12, CYML: choose your main lift):
  `Set 1: 5 reps (RPE 8, 81–83 % of 1RM) · Set 2: 5 reps · Set 3: AMRAP`. Targets mix RPE and a % range; the last set is often AMRAP.

**Cases** (pre-fill)

| 1RM         | Scheme                                                 | Bar | Sets filled with                                                      |
| ----------- | ------------------------------------------------------ | --- | --------------------------------------------------------------------- |
| 140         | 3 × 5 @ 81 %                                           | 20  | 112.5, 112.5, 112.5 (113.4)                                           |
| 140         | % changed 81 → 82                                      | 20  | 115, 115, 115 (114.8)                                                 |
| 140         | % changed 82 → 83                                      | 20  | 115, 115, 115 (116.2: same bar)                                       |
| 140         | set 1 changed to 114                                   | 20  | 114, 112.5, 112.5 (a logged weight keeps its 0.5 kg step)             |
| 139         | 1 × 1 @ 100 %                                          | 20  | 139 (140 would beat the 1RM, section 1)                               |
| 140         | 3 × 5 @ 81 %, reopened                                 | 20  | shows 81 % (worked back from 112.5 it would read 80)                  |
| 145 (PR)    | the 81 % log, reopened                                 | 20  | still 81 %, sets unchanged                                            |
| none        | kg box typed 140                                       | 20  | 140, 140, 140                                                         |
| none        | kg box 100 focused, left                               | 20  | unchanged (hand edits kept)                                           |
| none        | kg box typed 500, Save                                 | 20  | "Max 400 kg", not saved; box back to 20, as before typing             |
| 110 (bench) | kg 90, 3 × 3; set 2 typed 100; set 3 typed 105, reps 2 | 20  | 90 × 3, 100 × 3, 105 × 2; no % saved                                  |
| 140         | 3 × 5 @ 81 %, switched to kg                           | 20  | 112.5 × 5 three times, unchanged; the box shows 112.5                 |
| 140         | kg, set 2 typed 100, switched to "%"                   | 20  | unchanged until the % stepper is touched, which refills all           |
| 140         | set 2 typed 500, Save                                  | 20  | "Max 400 kg" under set 2, back to its weight before typing; not saved |
| 140         | % typed 81                                             | 20  | 112.5, 112.5, 112.5; the "8" on the way changes nothing               |
| 140         | set 2 set to 100, sets typed 10                        | 20  | 10 sets, set 2 still 100                                              |
| 140         | set 3 reps typed 99, Save                              | 20  | "1 to 30 reps" under set 3, back to 5; not saved                      |
| 140         | a kg log (no saved %), reopened                        | 20  | opens in kg; the box shows the first set's weight                     |

**Open questions**

- **S1 · A reopened log's % stepper.** It refills every set from **today's** 1RM: log 3 × 5 @ 81 % of 140 (112.5), PR to 145, reopen, tap the % → every set becomes 117.5, a lift that never happened. Proposed: show the scheme as text on a reopened log ("3 × 5 @ 81 %") and fix sets one by one. Or refill from that day's 1RM, looked up in the `oneRepMaxes` history by the log's date (no new column).

## 5. PR detection

**Decided**

- **The PR and the 1RM are two numbers** (decided 2026-12-05). The **PR** is your heaviest single: real kilos, from a log (that log carries the red PR badge, section 7) or a typed tested 1RM (section 6, no log carries it). The **1RM** is what the % table runs on, and it may be an estimate.
- **The % table runs only on 1RMs you saved**: onboarding, the first-log offer, Change on lift detail, the PR sheet. Nothing moves it on its own.
- On save, the PR sheet comes up after a single that **beats the current 1RM** (tested or estimated): it offers to update it. Or after a **new heaviest single while the 1RM is estimated**, even below it: "New PR: 140 kg. Use it for your %?" Saying yes makes 140 the tested 1RM: a real lift replaces a guess.
- **A light first single is offered too, and the sheet says so** (P16, decided 2026-12-05). 146.5 estimated, a technique day at 5 × 1 @ 100: the sheet says it's your first tested single, that your estimate (146.5) is higher, and that saving changes your percentage table. Closing the sheet keeps the estimate (no Cancel button, as every sheet).
- **Every new heaviest single below an estimated 1RM brings the sheet** (decided 2026-12-05). Closed at 100, then 120 × 1 and 135 × 1 on later weeks: a sheet each time, and the badge moves each time.
- Wording (draft): eyebrow "First tested 1RM" (the first single) or "New PR" (later ones), the kg, "Your first real single." or "Heavier than your 100 kg single.", then "Your estimate is higher: 146.5 kg. Saving it sets your percentages from 100 kg.", button "Save as tested 1RM".
- **Only singles can be a 1RM PR.** A 1-rep set heavier than the current 1RM beats it (142 × 1 beats 140). A multi-rep set never does, whatever its Epley estimate (113.5 × 8 → est. 143.5 is not a PR), whether the current 1RM is tested or estimated, and it brings up no sheet. To act on a strong multi-rep set, use Change on lift detail. An AMRAP is the exception for the 1RM, not for the PR (next).
- **An AMRAP is a 1RM signal, not a record** (decided 2026-12-12). The box's last set is an AMRAP at the weight of the 5s, to check the 1RM: 5 or 6 reps at 85 % means it fits, 8 means you've outgrown it (the "+" set of 5/3/1 works the same way). So an AMRAP holds no record of its own (records stay 1, 2, 3 and 5 reps), but an AMRAP well above what the % predicts **warns that the 1RM may be too low** (decided 2026-12-12), with a sheet that offers the estimate (decided 2026-12-18, next). Epley's full estimate would jump the 1RM by more than any program does (120 × 8 on 140 → 152, where 5/3/1 adds 2.5 to 5 kg a cycle), so the sheet shows it in a stepper to take less, and nothing saves without a tap. **Pull-up AMRAPs** warn like any other (2026-12-27): the 3 % counts bodyweight + belt, as the estimate does (80 kg, 1RM +10: +0 × 12, read as 8, gives +21 and warns). Without a bodyweight there is no estimate, so no warning. Found on 2026-12-11: 3 × 5 @ 100 then 100 × 8 AMRAP showed "5RM PR 100 × 5" and the 8 nowhere; the row still shows the 5 (next), the 8 now carries its label in the log and brings the warning when strong.
- **A 1-rep AMRAP is still a single** (decided 2026-12-14): 145 × 1 marked AMRAP on a 140 1RM offers the PR like any single. A single is a single; the switch only changes how 2 or more reps count.
- **A lift with no 1RM: an AMRAP can give the first 1RM** (decided 2026-12-14). 120 × 8 AMRAP as the first log offers "first 1RM 152, estimated" like any set; there's no 1RM to warn against yet.
- **An AMRAP never counts toward a rep record, not even the 5RM** (decided 2026-12-12). In the box's program the AMRAP follows two sets of 5 **at the same weight**, which already hold the 5RM there: counting 100 × 8 as a 5 would only tie them (the first keeps it), so it would change which set the row shows, not which record you hold. "5RM PR 100 × 5" is accurate: the badge says 5RM, the set is the 5 that earned it. Revisit if the box programs AMRAP-only days (100 × 8 with no 5s before it).
- **The warning shows when the AMRAP's estimate, counting at most 8 reps, is at least 3 % above the 1RM** (decided 2026-12-12). Why a % and not a rep count: programs count reps above what the % allows (nSuns, Juggernaut), and 7 reps at 90 % (+14 kg on 140) says far more than 7 at 83 %. A fixed rep minimum misses 125 × 7 at 90 %; a 2.5 kg margin doesn't scale with the 1RM; "beats the 1RM" alone warns after nearly every AMRAP (Epley runs high at 85 %: 120 × 6 → 144); 4 % never fires for a 140 lifter at 83 % (115 × 8 → +3.9 %, as 116.2 is loaded as 115). **9+ reps are read as 8** (you did 10, so you did 8): if those 8 already warn, the AMRAP warns; if not, nothing, since Epley isn't trusted past 8 (105 × 12 at 75 % is normal). The 8-rep estimate is low, which is safe for warning.
- **The warning is a sheet, right after saving the log** (decided 2026-12-18, canvas "PR Board — AMRAP", page "After saving", H3; replaces the card on Lift detail of 2026-12-12). Why: the grey card under the 1RM sat on the grey % table and went unseen, and it only showed if you opened the lift later. The moment you know is the save. Tried on the canvas and dropped: a louder card (ink, outlined, headline and icon), a toast over Lift detail, a mark beside the 1RM.
  - **What it shows**: "Back Squat · AMRAP 120 × 8", the title "Your 1RM may be too low", then "Estimated 1RM" in a stepper (0.5 kg steps, as on Set 1RM; the number at Lift detail's 1RM size, outlined round − and +, decided 2026-12-18: the regular stepper's size read too quiet for the sheet's one question) with "Was 140 kg · +12 kg" under it, and one button, "Save 152 kg", that follows the stepper. No paragraph. No Cancel: the scrim and the back gesture close it (as every sheet).
  - **Saving sets the 1RM in one tap**, no Set 1RM sheet in between. It's saved as **estimated**, dated **the AMRAP log's day** (not today: a log entered late lines up with the chart, section 9). A tested 1RM becomes an estimated one ("Tested 12 Nov · 140" → "Estimated 18 Dec · 152"); the 140 single stays the **PR** and keeps its badge, since the PR and the 1RM are two numbers. Change on Lift detail could already do this.
  - **The stepper never goes below the current 1RM + 0.5**: lower would say the 1RM is too high, which isn't this sheet's question.
  - **9+ reps**: the estimate counts 8, with no line saying so (decided 2026-12-18: the sheet stays one number and one button; + is there if it feels low).
  - **Closing the sheet dismisses that AMRAP** (`amrapWarningDismissedAt` on the log): the sheet comes once per AMRAP. **No card on Lift detail any more**, no push notification, nothing on the Lifts list. To act later, Change next to the 1RM.
  - **One sheet per save: the PR wins.** A log with a single that brings the PR sheet and a strong AMRAP (145 × 1, then 120 × 8 AMRAP on 140) shows only the PR sheet: a real single beats a guess. The AMRAP then says nothing (with no card, nothing is left to show it); Change is there.
  - **It's about the lift's latest AMRAP**, checked against the 1RM when the log is saved. The sheet comes up when a save makes the latest AMRAP warn and it wasn't dismissed (cases below).
- **Not only 1RM PRs: rep PRs too** (decided 2026-12-02). A set can be a PR for its rep count, the way boxes write "3RM PR": 142.5 × 2, heavier than every earlier double, is "PR 142.5 × 2". No formula: it compares real kilos at the same reps. How it's counted: P10, P12–P14.
- **A rep record is your heaviest set at that rep count, worked out from your logs** (P10, decided 2026-12-05, replaces "offered, declined = doesn't count"), like the red badge (section 7). Nothing is stored and no sheet decides it: 5×5 @ 100 is your 5RM as soon as the log is saved. Equal is not a record, so on a tie the first one keeps it (earliest date, then saved first). Deleting the log, or editing the set lighter, hands it back to the next heaviest set. A sloppy triple you don't want to count: edit the set.
- **Rep records at 2, 3 and 5 reps** (P12), like SugarWOD; BTWB uses 1/3/5/10, Hevy and Wodify every count. 1 rep is the 1RM, with its own rules. A set of 4, or 6 and more (an AMRAP 113.5 × 9), is never a rep record; it still shows on the progress chart (section 9) with its reps.
- **A set counts only for its own rep count** (P13). 145 × 3 is a 3RM, not also a 2RM; 120 × 4 is no record (4 isn't on the list), even above a 3RM of 115. So 142.5 × 2 after an earlier 145 × 3 is still a new 2RM (Wodify would not count it: it skips a PR when more weight was moved at more reps).
- **A rep record never moves the 1RM** (P14). 1RM 140, then 142.5 × 2: a new 2RM of 142.5, the 1RM stays 140 and so does the % table, until a single beats it. On the progress chart that ×2 point sits above the 1RM line.
- **Equal is not a PR** (140 × 1 vs a tested 140: nothing). Except when the current 1RM is **estimated** and 140 × 1 is a new heaviest single: that's the heaviest-single sheet ("New PR", 140 kg, "You hit your estimate."), same kilos, the table doesn't move, the label goes from Estimated to Tested. No separate "Mark as tested" sheet (P18, decided 2026-12-05).
- **Several singles beat it: offer only the heaviest** (142 then 145 → "New 1RM: 145"). The lighter ones stay in the log as normal sets and don't enter the 1RM history. The same weight twice is one offer.
- **Deleting a log that set a 1RM deletes that 1RM entry too**: the 1RM goes back to the previous entry (145 deleted → 140 again), and the % table follows. If it was the only entry, the lift goes back to having no 1RM. The delete confirmation says so: "This log set your 1RM (145). Deleting it brings back 140."
- **Saving a new log runs PR detection; so does an edit that changes the sets.** Editing an old 138 × 1 up to 142 × 1 offers the PR.
- **An edit keeps the 1RM the log set as long as the set that earned it is still there** (decided 2026-12-27, replaces "any change to the sets removes it"). Why: switching "Last set AMRAP" on a PR log, or correcting a warm-up, brought the PR sheet back, and closing it lost the 1RM. The 1RM's date follows the log's.
  - **Only what the edit brings is offered.** 145 × 1 kept and 150 × 1 added → offers 150 against 145; closing the sheet keeps 145, saving replaces it (a log sets one 1RM, so deleting the log goes back to 140). The AMRAP sheet comes only when the edit changed the AMRAP or switched it on.
  - **When that set goes, so does the 1RM**, and the log is checked again: 145 edited to 142 → offers "New 1RM: 142" (still beats 140); edited to 138 → no sheet, 1RM back to 140.
  - A 1RM saved from the **AMRAP sheet** stays as long as that AMRAP does: another weight or reps, or the switch turned off, removes it.
  - An estimated **pull-up** 1RM stays as long as the log's strongest set does, whatever the bodyweight is today: its kilos can't be worked out again once that has changed.
- **A backdated log is compared with today's 1RM**, not the one on its date. Current 145 (29 Nov), log dated 15 Nov with 143 × 1 → not a PR. With 148 × 1 → PR: it becomes current, dated 15 Nov. No PRs are slotted into the past.
- **Declining the offer is not remembered.** The 1RM stays as it was, and any later save with a single above it offers again (including editing that same log).
- **A lift with no 1RM is the one exception to singles only**: there's nothing to beat, so the first log offers a first 1RM. It offers the **higher** of the heaviest single (tested) and the best Epley estimate (estimated): 90 × 1 and 90 × 5 → 105 estimated. On a tie, tested wins (99 × 1 and 90 × 3 → 99 tested). Sets above 8 reps, and pull-ups for reps while the bodyweight isn't known, give no estimate (section 2): a first log of only 100 × 15 offers nothing. Same as "estimate from a set" on the Set 1RM sheet.
- **The first-1RM sheet names the set** and says what saving does (decided 2026-12-03): "Estimated from 90 × 8. Save it to see your weights for every percentage." or "Your heaviest single, 100 × 1. Save it…". The button says how the 1RM is stored: "Save as estimated 1RM" or "Save as tested 1RM" (2026-12-05). When several sets give the same 1RM, the first one is named.

**Cases**

| Current 1RM           | Log                    | Offer                                      |
| --------------------- | ---------------------- | ------------------------------------------ |
| 140 tested            | 142 × 1                | New 1RM: 142 (tested)                      |
| 140 tested            | 113.5 × 8              | nothing (est. 143.5, but not a single)     |
| 146.5 est., no single | 120 × 8                | nothing (est. 152; Change to update)       |
| 146.5 est., no single | 140 × 1                | New PR: 140, use it for your %? (tested)   |
| 146.5 est., PR 140    | 135 × 1                | nothing (not the heaviest single)          |
| 146.5 est., PR 140    | 150 × 1                | New 1RM: 150 (tested), badge moves         |
| 140 tested            | 140 × 1                | nothing (equal)                            |
| 140 estimated         | 140 × 1                | New PR: 140, you hit your estimate         |
| 140 tested            | 142 × 1, 145 × 1       | New 1RM: 145 (only the heaviest)           |
| 140 tested            | 145 × 1, 145 × 1       | New 1RM: 145 (one offer)                   |
| 145 tested, 29 Nov    | 143 × 1, dated 15 Nov  | nothing (compared with today's 145)        |
| 145 tested, 29 Nov    | 148 × 1, dated 15 Nov  | New 1RM: 148, dated 15 Nov                 |
| none                  | 80 × 5, 80 × 5, 80 × 5 | First 1RM: 93 (estimated, 93.33 down)      |
| none                  | 90 × 1, 90 × 5         | First 1RM: 105 (estimated, the higher)     |
| none                  | 100 × 1, 90 × 3        | First 1RM: 100 (tested, est. 99 lower)     |
| none                  | 99 × 1, 90 × 3         | First 1RM: 99 (tested, tie)                |
| none                  | 100 × 15               | nothing (no estimate above 8 reps)         |
| none (snatch)         | 70 × 3                 | nothing (Olympic: singles only)            |
| none (snatch)         | 70 × 3, 75 × 1         | First 1RM: 75 (tested)                     |
| none                  | 80 × 5, 70 × 12        | First 1RM: 93 (estimated; 12 reps skipped) |
| 140, then 145 by log  | that log deleted       | 1RM back to 140, confirmation says so      |
| 140, then 145 by log  | that log edited to 142 | entry removed, offers New 1RM: 142         |
| 140, then 145 by log  | that log edited to 138 | entry removed, 1RM back to 140, nothing    |
| 140, then 145 by log  | only its note edited   | 145 stays, no sheet                        |
| 140, then 145 by log  | its AMRAP switched     | 145 stays, no PR sheet                     |
| 140, then 145 by log  | its warm-up edited     | 145 stays, no sheet                        |
| 140, then 145 by log  | 150 × 1 added to it    | 145 stays, offers New 1RM: 150             |

**Cases** (AMRAP warning; the weight is the % pre-fill on a 20 kg bar)

| 1RM | AMRAP             | Estimate (8 reps max)     | Warning?                      |
| --- | ----------------- | ------------------------- | ----------------------------- |
| 140 | 120 × 6 (85 %)    | 144, +2.9 %               | no                            |
| 140 | 120 × 7 (85 %)    | 148, +5.7 %               | yes                           |
| 140 | 115 × 7 (83 %)    | 141.5, +1.1 %             | no                            |
| 140 | 115 × 8 (83 %)    | 145.5, +3.9 %             | yes                           |
| 140 | 125 × 5 (90 %)    | 145.5, +3.9 %             | yes (about 3 expected)        |
| 140 | 120 × 10 (85 %)   | 152 (read as 8), +8.6 %   | yes                           |
| 140 | 105 × 12 (75 %)   | 133 (read as 8), −5 %     | no (normal at 75 %)           |
| 140 | 112.5 × 10 (80 %) | 142.5 (read as 8), +1.8 % | no (Epley past 8 not trusted) |
| 118 | 100 × 6 (85 %)    | 120, +1.7 %               | no                            |
| 118 | 100 × 7 (85 %)    | 123, +4.2 %               | yes                           |

**Cases** (when the AMRAP sheet comes up; 1RM 140)

| Save                                                               | Sheet?                                  |
| ------------------------------------------------------------------ | --------------------------------------- |
| a new log ending 120 × 8 AMRAP                                     | yes, 152 in the stepper                 |
| a new log ending 120 × 10 AMRAP                                    | yes, 152 (counted as 8 reps)            |
| a new log: 145 × 1, then 120 × 8 AMRAP                             | no: the PR sheet only                   |
| editing the latest AMRAP log, 120 × 6 → 120 × 8, never dismissed   | yes                                     |
| editing a log whose sheet was closed                               | no (stays dismissed)                    |
| an old notebook session, dated before the latest AMRAP, that warns | no (not the latest AMRAP)               |
| editing an older AMRAP, not the latest                             | no                                      |
| editing another set of a log that set the 1RM, its AMRAP unchanged | no                                      |
| sheet at 152, stepper taken down to 145, Save                      | 1RM 145, estimated, dated the log's day |
| stepper at 140.5, −                                                | stays 140.5 (floor)                     |

**Cases** (rep records: 2, 3 and 5 reps)

| Records before     | Set                  | Record                                    |
| ------------------ | -------------------- | ----------------------------------------- |
| no 5-rep record    | 5×5 @ 95             | New 5RM: 95 (the first one counts)        |
| 5RM 95             | 5×5 @ 100            | New 5RM: 100                              |
| 5RM 100            | 5×5 @ 100            | nothing (equal)                           |
| 2RM 135, 1RM 140   | 142.5 × 2            | New 2RM: 142.5 (1RM stays 140)            |
| 3RM 115, 2RM 142.5 | 145 × 3              | New 3RM: 145 (not a 2RM: exact reps)      |
| 3RM 115            | 120 × 4              | nothing (4 isn't a record count)          |
| any                | 113.5 × 9 (AMRAP)    | nothing (9 isn't a record count)          |
| 2RM 142.5          | 140 × 2 a week later | nothing (lighter; 142.5 keeps the record) |

**Open questions**

- **P19 · The rep-PR sheet** (parked 2026-12-05, after the badge). Since a rep record is worked out (P10), the sheet would only tell you, not decide. Drafted before that change: a first set at a rep count is offered too, so the first weeks bring a sheet after most classes (P11); several records from one log show one sheet with a ticked list (1RM 142, 2RM 125, 3RM 115, 5RM 100, rep order) and Save stores the ticked ones (P15); one record shows the big sheet ("New 5RM", 100 kg, "Your 5RM was 95 kg.", "Save 5RM"). Open: is there a sheet for rep records at all, and if so what does its button do now that nothing is saved?

## 6. Onboarding

**Decided**

- **Welcome → the Lifts list, no 1RM step** (decided 2026-12-06, after using the v0 build on a phone). "Get started" saves every lift without 1RMs (15 since 2026-12-29, section 7) and opens the Lifts list. A Your 1RMs step was tried twice: six fields on one screen (the number pad covered half of them and has no Next or Done key), then six rows each opening a sheet, which turned out to be the Lifts list a second time. 1RMs are set from Lift detail like any other day.
- **Every Lifts row opens Lift detail, with or without a 1RM** (decided 2026-12-06). Opening the Set 1RM sheet straight from an empty row was rejected: a lift with no 1RM still needs Lift detail to log a session, and that first log can give the first 1RM (section 5, **P8**). Lift detail's empty state names both ways (section 2). **Both buttons sit in that card, side by side: "Set 1RM" and "Log session"** (decided 2026-12-06, after the text named a button at the far bottom of the screen). The bottom "Log session" is gone while the lift has no 1RM, so each action shows once, under the sentence that explains it. It comes back once there is a 1RM (the card becomes the % table). A first log whose offer was declined leaves the lift without a 1RM: the card and its two buttons stay.
- **No extra text on the first Lifts list** (decided 2026-12-06): each row already says "Set 1RM". No hint that would need a rule for going away.
- **Welcome is the name, one line and the button** (decided 2026-12-14): "Your strength log, built for the box.", the "Free…" line, "Get started". The "Set your 1RMs and you're ready for class. It takes a minute." paragraph went: the rows say "Set 1RM", and 1RMs are set one lift at a time, not in a minute-long setup. **The name fills the width** (decided 2026-12-31): "PR" over "Board" at the top, "Board" from margin to margin on any phone, the tagline and the "Free…" line together above the button, all on the left margin like the rest of the app. Tried and rejected: mascots, a lifter in lights, a split-flap board, everything centred.
- **No Pick lifts step** (decided 2026-12-05): every lift is saved, and all but Push Press and Thruster show from the start (2026-12-29, section 7). Pick lifts only hid lifts the box doesn't do, which hiding from the Lifts list already does (section 7). No picker with the Olympic lifts either (2026-12-29, section 7).
- **v0 offers 15 lifts** (2026-12-29, was six): the box's CYML list, Back Squat, Front Squat, Strict Press, Bench Press, Deadlift (barbell) and Strict Pull-Up (bodyweight: weight on the belt, no bar), and the nine of the first batch after them, all on a barbell (section 7). Design gap: the canvas `MinOnboardLifts` shows 13 lifts in three groups and no pull-up.
- **No custom lifts in v0**: those 15 only. The canvas "+ Custom lift" button is hidden. First thing to add when other boxes use the app (name + barbell/bodyweight).
- **A typed 1RM is a lift you did** (P17, decided 2026-12-05): it's saved as tested and counts as your heaviest single, though no log carries its badge. Typed 150, then 145 × 1: no PR, no sheet; 155 × 1: "New 1RM: 155". A guess goes through "estimate from a set". **A new typed 1RM replaces the earlier ones** (decided 2026-12-05): only the latest one typed counts, so a typo fixed with Change stops counting (typed 160, fixed to 150, then 155 × 1: a PR). A typed estimate replaces a typed tested one too (tested 150, then Change to estimated 160: the 150 no longer counts).
- **A lift without a 1RM stays on the list** (decided 2026-12-05): it means "I don't know my 1RM", never "my box doesn't do this"; that is hiding it (section 7). 1RMs are typed on a number pad (section 2).
- **Nothing to lose before "Get started"**: Welcome saves nothing, so killing the app there just shows Welcome again.
- **Onboarding is shown once**: after "Get started" it never comes back (until a reinstall). Changing lifts afterwards: **Add lift** and **Hide from list**, section 7.

## 7. Lifts list and lift detail

**Decided**

- List shows each lift's 1RM, **alphabetically by the name shown, for now** (decided 2026-12-06): Back Squat, Bench Press, Deadlift, Front Squat, Strict Press, Strict Pull-Up. Each lift keeps its place whatever was logged, so the thumb learns where it is. A translated list sorts by its own names. "Most recently used first" was dropped: on a fresh install nothing is logged, so the list showed a fixed order that looked random, and with six lifts a stable place beats recency. Recency may come back when custom lifts make the list long.
- **The Lifts list is the way to the lift, and says when you last lifted it** (decided 2026-12-18, replaces "the Lifts list is about what's new" of 2026-12-05). At the box it's a way through: one tap to the lift. Each row: a mono line **"Last 17 Dec"** above the name, the name and the 1RM under it (the same pattern as Lift detail's "Tested 12 Nov" above "Back Squat 140"). Canvas "PR Board — Lifts row with a new record", page "Last lifted date", P1. **No plate strip** (tried with the rebrand, removed 2026-12-15): each barbell 1RM drawn as bumper-coloured blocks under the name put blue, yellow and green on every card; cards without a strip (pull-ups, no 1RM) came out shorter; and at the box you load a %, not your 1RM. The plates stay where you load from: the 1RM on the bar and the plate chips on Lift detail (section 3), and the PR sheet. Not a dashboard: all the records belong on Progress (section 9).
- **The date is the lift's last log** (decided 2026-12-18): the latest by the day lifted, then the one saved last (Sessions' order). It's the log's date, as everywhere in the app: logged on 20 Dec for 16 Dec reads "Last 16 Dec". **The year only when it isn't this year** ("Last 12 Nov 2025"). Today is a date like any other ("Last 18 Dec", no "Today"). A 1RM set without a log (onboarding, Change) isn't lifting: **no log, no line**, just the name and the 1RM. Deleting the last log falls back to the one before, or to no line. Why a date: "what did I lift last", read before class. "Last" stays: a bare date by the 1RM reads as the 1RM's date (removed 2026-12-15, next). Tried on the canvas and dropped: the date under the name (L1, L2, L4, L5), under the 1RM (L3, R1–R3), and "Last lifted" spelled out.
- **No record on the list** (decided 2026-12-18, replaces N1–N3b of 2026-12-05, built as a pill under the name). The PR sheet celebrates a record when it's saved and its badge stays on the log in Sessions; on the list it repeated for up to 14 days something you knew, and it always described the last session, which the date now points to. Tried on the canvas and dropped: "New PR" as red text in the date line (L4b, L5, L7), under or above the 1RM (L6, L8: "New 3RM" by 120 kg reads as "3RM: 120", and "New PR" by a 1RM the PR sheet didn't change is false), a red date, a red dot, a red star, a red 1RM (P2–P5: a wordless mark can't say what it means). If the news is missed after use at the box, the red date (P2) is the cheapest to bring back. **No PR red on the list**: it stays on the PR sheet and Sessions (was "The list has no colour" until 2026-12-31, when each row got its figure with a blue plate).
- **Each row starts with a small still figure of the lift** (decided 2026-12-31): the Movement tab's figure at its clearest moment, blue plate included. No rack, it can't be read at that size; the bench and the pull-up bar stay. With large text the figure goes: the name needs its room. A name and a weight that still don't fit on one line go on two, the weight under the name, so a name never breaks mid-word. Known: Front Squat, Thruster and Clean look the same, so do Snatch and Overhead Squat, Clean & Jerk and Jerk. The name says which, Movement shows how they differ.
- **No tested/estimated on the Lifts list, no 1RM date, no "No 1RM yet"** (decided 2026-12-15, after the badge made rows crowded). The list is the way to the lift, not where you read the %: Lift detail says "Estimated 12 Dec" right above the table you load from. On the list it was grey text on every row that rarely changed, and "No 1RM yet" repeated "Set 1RM". An estimated 1RM now looks like a tested one on the list; tapping the lift shows which. A short "est." beside the kg was weighed and dropped.
- **Lift detail has three tabs: Weights, Sessions and Movement** (the first two decided and built 2026-12-18, Movement 2026-12-30; canvas "PR Board — Lift detail tabs"). Why: the logs sat under the % table, out of sight, and "See all" led to a separate History screen. Above the tabs, on both: the 1RM's source line ("Tested 12 Nov"), the lift name and the big 1RM with **"Change 1RM" under the number** (decided 2026-12-19: "Change" by the date read as changing the date; spelled out and under the number it changes, it can't; the whole source line under the number made the column so wide the name broke onto two lines). **Weights**: the loaded bar (the 1RM drawn on the bar, its plates and the bar's name), then the % table. **The loaded bar sits at the top of Weights, not above the tabs** (D1, decided 2026-12-19): it's about loading, which happens on Weights; above the tabs it would push Sessions down on every visit, and pull-ups and lifts without a 1RM have none, so the tabs would sit at a different height from lift to lift. **Sessions**: every log of the lift (below). Log session stays in the footer on both.
  - **Underline tabs**: the two words, an ink line under the one shown. Not the pill toggle: the pill is how the app picks a value (bar 20 | 15, % | kg); tabs switch what you see. "Sessions" carries the log count in mono ("Sessions 11"), and no "0" before the first log (2026-12-31). Tap only, no swipe between tabs: a swipe fights the back gesture.
  - **Always opens on Weights**, never on the last tab used: at the box you open a lift to load the bar.
  - **After saving a log** (and the PR sheet, if one showed): back on **Sessions**, the new row briefly highlighted. Logging happens after class; the row confirms the save and shows its badge. The next visit from the Lifts list opens on Weights again.
  - **The tabs are there with 0 logs**: Sessions says "No sessions yet". A tab that appeared with the first save would make the screen jump, and that save lands on Sessions anyway.
  - **Pinned when scrolled**: on a long Sessions list the title block shrinks to one line ("Back Squat 140 kg") and the tabs stick under it, so Weights is one tap away from anywhere in the list. **A tab picked shows from its top**, title included (built 2026-12-18): Weights is rarely long enough to stay pinned, so keeping the scroll cut its title in half.
- **Movement shows how the lift goes** (decided 2026-12-30; prototype "PR Board lift figures", https://claude.ai/artifact/2HiXrBaKsho9NiyraEY9CQ). Why: "Clean" and "Power Clean" on the board don't say what differs. A figure seen from the side does the lift on a loop in a grey card. All 15 lifts have one. **No text under it** (2026-12-31: one line per lift was tried on the simulator and dropped; the figure says it).
  - **A tab, not a sheet behind a small figure** by the 1RM: a tab is seen, a figure has to be guessed as tappable. Last of the three, from most used to least (kept 2026-12-31; first or in the middle would put Sessions further away); Lift detail still opens on Weights.
  - **A tap pauses it**, the icon in the corner says so. It stops under another screen. With Reduce Motion on it waits on a still until it's played.
  - **The plate is the 20's blue**, the rack, bench and pull-up bar grey. A pull-up's plate hangs from the belt.
  - **Cleans and snatches show the catch depth**: a dashed line at knee height and a dot on the hip, only around the catch. That's the whole difference with the power versions.
  - **Later**: two lifts side by side, in sync (Clean and Power Clean), left out of the first version.
- **The way into Progress** (section 9) is a chart icon in the top bar, beside the "…" of the lift settings (decided 2026-12-05, placed 2026-12-19): always there, since Progress always opens (G3), and it takes no height on a screen that's already full. Check it on the canvas before building.
- **Lift settings are a sheet, from a "…" in the top bar** (decided 2026-12-19, D2; canvas "PR Board — Lift detail tabs", T3). Under the lift's name, two rows with the same pill (2026-12-19: a pill beside an underlined link read as two kinds of control): **"Bar weight" 20 kg | 15 kg** (no note: the caption on Weights shows what it changed) and **"Show on home screen" Yes | No** (the place the lift leaves, named; "Show this lift" didn't say where, "Keep" read as delete, "Lifts list" isn't a name users see. Risk taken: on iPhone "Home Screen" is also the phone's app icons). No shows "Nothing is deleted. You can bring it back anytime from Add lift." under the row, as an info note (an info icon and the sentence in a grey box, 2026-12-19: a bare mono line under a row of label and pill looked misplaced). **Both keep the sheet open**: No hides the lift at once, Yes puts it back, and on the way back the Lifts list no longer has it, with no Undo bar (the toggle was the undo). The bar toggle leaves the header: a bar is set once per lift and rarely changed (section 3), so it needn't be on screen every visit. A sheet, not a page: two rows leave a page empty, the loaded bar changes behind the scrim, and it's how the app changes a lift elsewhere (Set 1RM, Add lift). A page comes back if custom lifts bring more (rename, delete).
  - **Picking a bar keeps the sheet open**: the pill picks a value, as everywhere, and closes nothing. The loaded bar and its caption change above the sheet; a wrong tap is one more tap. The scrim or a swipe down closes it.
  - **The bar is named under the loaded bar: "Per side · 20 kg bar"**. With the toggle gone from the header nothing said which bar the plates are for, and a 1RM under 20 kg starts on the 15 kg bar unasked.
  - **On pull-ups the sheet holds the bodyweight** where a barbell has its bar (2026-12-27). It saves as it's typed.
  - **No "…" when the sheet would be empty**: no bar to pick (a barbell lift without a 1RM, which has no table to load) on the last lift on the list (it can't be hidden). A dimmed item with a reason was weighed and dropped. On the last barbell lift the sheet holds only the bar.
  - **Hiding from the sheet** closes it and goes back to the Lifts list ("After hiding", below).
- **App settings are a sheet, from a "…" at the top right of the Lifts list** (decided 2026-12-29, replaces the "Privacy policy" link under the list of 2026-12-14). Two rows, each with where it goes: **"Send feedback" hello@prboard.app** opens a mail, **"Privacy policy" prboard.app/privacy** opens Safari. Why: the list is for picking a lift, and legal text isn't part of that. App Review guideline 5.1.1 still wants the policy reachable inside the app, not only in App Store Connect. The address is written out, so a phone without a mail app still shows where to write.
  - **Titled "Settings"** (decided 2026-12-29, after "About" and "PR Board" were tried): it's the word people look for. The theme and "Olympic lifts" (both below) are the first real settings; CSV export and the app icon go here too. It may become a page then.
  - **Not "Free. No account, no ads, no tracking."**: that's for someone still deciding, so it stays on Welcome and in the store.
- **Dark theme: Auto | Light | Dark in Settings, on iPhone** (decided 2026-12-29; canvas "PR Board — Dark theme", https://claude.ai/artifact/ENyNbwk6y5QzSf5tp72q1s, artboards L2, R1 and S1). Hybrid Heroes' dark greys, as the light theme has their light one. Colours are in `brand.md`.
  - **Auto is the default**, on phones that already have the app too: it follows the phone, also while the app is open. A pick shows at once, the sheet staying open, and is kept after a restart.
  - **Plates keep their colours**, the white 5 included. The black iron ones turn grey: black disappears on a dark card, and black with a light edge looked like an empty outline on the bar (L1).
  - **"New PR" is a brighter red in the dark** (today's reads 3.2:1 there, under the 4.5:1 minimum). The filled PR badge keeps its red, with white on it.
  - **Sheets are a step lighter than the screen**, or their edge disappears.
  - **Android stays light, with no Theme row**: React Native only swaps colours by itself on iOS. Before the Android release: the same colours, applied on the next start. Swapping at once there means every component reads the theme.
- **Add lift and Hide from list replace Edit lifts** (direction decided 2026-12-15, after a UX review; built the same day, with the six lifts, ahead of a bigger catalog). The chip wall stopped working around 10–12 lifts: ticks scatter, and a chip can't say which hidden lift has sessions. Hiding is nothing deleted: a hidden lift's 1RMs and logs come back when it's added again. Sketches: canvas "PR Board — Edit lifts at scale" (B1, B2, H1–H3).
  - **The Lifts list holds only your lifts**, its last row "+ Add lift"; the Edit button and the Edit lifts screen go. **The row shows only when a lift is hidden** (decided 2026-12-15): with six lifts the sheet only ever holds hidden ones, so on a fresh install (all six on the list) a row would open an empty sheet. Hide one and the row appears; add the last one back and it goes. It stays for good once the catalog has lifts you never had.
  - **Add lift is a sheet**: the lifts not on your list, grouped (Strength, Olympic) once those lifts are in, search once the catalog is long, "Create a lift" at the bottom once custom lifts exist (with six lifts: none of the three, just the lifts A to Z). **Adding keeps the sheet open** (built 2026-12-15): the lift leaves the sheet and joins the list behind it, so bringing back three lifts is three taps; adding the last one closes the sheet. A hidden lift with history says so ("110 kg · 9 sessions"), so adding it back is the way to undo a hide.
  - **Three ways to hide, one result**: swipe left on a row ("Hide", ink, not red: nothing is deleted), long-press a row ("Hide from list"), and "Show on home screen: No" in the lift settings sheet (the "…" on Lift detail). Swipe alone can't be found, so the sheet is the visible way. The underlined link at the end of Weights went with the sheet (2026-12-19). VoiceOver gets a "Hide" action on each row.
  - **After hiding**: back on the Lifts list, an ink bar "Strict Press hidden · Undo", gone after a few seconds or on the next tap, after a swipe or a long-press. Not after the settings sheet, which keeps its toggle and stays open (2026-12-19).
  - **One lift stays in each tab**, on every path: no "Show on home screen" in the last lift's settings sheet (a pull-up keeps its bodyweight there), its menu item dimmed, its swipe doesn't open.
  - **New lifts from an app update arrive hidden**: they wait in Add lift, so nobody's list grows by itself. An in-app marker tells you they're there (E1).
- **Nine more lifts, the first batch after the six** (decided 2026-12-29), all on a barbell: Snatch, Power Snatch, Clean, Power Clean, Clean & Jerk, Jerk, Push Press, Thruster, Overhead Squat. Plates, % table, logs and records work as on the other barbell lifts. The Olympic ones take a 1RM from a single only (section 2).
  - **Each lift stands alone**: a 100 kg Power Clean says nothing about the Clean's 1RM or records. "Clean" and "Snatch" are the full lifts, caught in a squat. One "Jerk" for push and split.
  - **The Lifts list has two tabs: Strength and Olympic** (decided 2026-12-29, canvas "PR Board — Olympic lifts on the Lifts list", option B: https://claude.ai/artifact/XokkLVrh96EZsoxocg6BSn), the same underline tabs as Lift detail. Olympic: Clean, Clean & Jerk, Jerk, Overhead Squat, Power Clean, Power Snatch, Snatch (Overhead Squat was in Strength for a few hours: it's trained for the snatch). Strength: every other lift. A to Z in each tab; the number after "PR Board" counts both. Turned down: two sections in one list, four sections (past one screen with only six lifts), one list with "Olympic" next to the date.
  - **A new user starts with the same six Strength lifts and all seven Olympic ones**, each with "Set 1RM", so the Olympic tab never opens empty. No picker in onboarding (section 6): "Get started" still takes one tap.
  - **"+ Add lift" ends a tab while a lift of that tab is hidden.** So Strength has it from day one (Push Press and Thruster start hidden), Olympic only after hiding one.
  - **The Add lift sheet uses the same two groups**, Strength and Olympic, A to Z; a group with nothing to add doesn't show. An added lift joins its own tab. No search with 15 lifts.
  - **"Olympic lifts" Yes | No in the app's Settings sheet** (decided 2026-12-29), above the two links, the same pill as "Show on home screen". Yes from the start, for everyone. For someone who never does them: one tap, not seven hides.
    - **No**: the tabs go, the list shows the Strength lifts as it did before the tabs, "PR Board" counts those only, and Add lift offers no Olympic lifts. A line under the pill says "Nothing is deleted. Your 1RMs and sessions come back with Yes."
    - **Yes again**: the tab comes back as it was, a lift hidden on its own still hidden.
  - **One lift stays in each tab** (decided 2026-12-29, was one on the whole board), so a tab is never empty.
  - **The app opens on Strength**, and coming back from a lift keeps the tab you left (decided 2026-12-29).
  - **Phones that already have the app** get the missing lifts at the next start. Their lists, 1RMs and logs don't change. The two Strength lifts arrive hidden. The seven Olympic lifts show directly in their tab, as for a new user (decided 2026-12-29): an exception to "new lifts arrive hidden", but the list they know doesn't grow.
  - **Not in this batch**: hang variants, pulls (often above 100 % of another lift), complexes, dumbbells and kettlebells. Weighted dips and chin-ups are the next candidates. Custom lifts ("Create a lift") come after this batch, for everything the list doesn't have.
- **A hidden lift's data is still exported** (once export exists, section 8): its logs and 1RMs appear in the CSV like any other lift's. A hidden lift with nothing logged has nothing to export.
- **The red PR badge sits on the log holding your heaviest single** (decided 2026-12-05); when that single is a typed 1RM (section 6), no log has it. A heavier single moves it; deleting that log moves it back. A saved estimate never gets it, not even the first 1RM. **Rep records (2RM, 3RM, 5RM) get a second badge**: a white pill with an ink edge in plain words, "3RM PR", like a tag, white so it stands out on the grey card (decided 2026-12-18, canvas "PR Board — Lift detail tabs"; the label says which record, so no colour code to learn: one hue per rep count read as no order, a ladder of one colour made the 5RM the faintest). A log that holds several shows the lowest rep count (1RM over 2RM over 3RM…).
- **Each Sessions row: date, the note, the log's set.** Laid out as H3 (decided 2026-12-18, canvas "PR Board — Lift detail tabs"): each month a grey card under its name, as before (white, without the card, was tried on the simulator and dropped the same day); the day as a column ("27"; the month is already the header above, decided 2026-12-18); **the set big**, what you lifted reads first, "AMRAP" after it when it was the AMRAP; the note small under the set; the record's pill on the right. Why: on one line the date, note, badge and set fought for width, notes were cut at different places and the sets didn't line up. The note is cut to one line with "…" (full note when the log is opened); no note → just the set. **The log's set** is the set of the record it set, matching its badge (5×5 @ 100 setting a 5RM, then 1 @ 120 → 100 × 5); several records → the badge's one; no record → the heaviest set: the highest weight, more reps on a tie (113.5 × 5, 113.5 × 5, 113.5 × 9 → 113.5 × 9). The Progress chart (section 9) draws the same set. Pull-ups: "16 × 3", without a belt: "0 × 12". Design gap: the canvas shows "5×3 @ 80%" and scheme names ("Heavy single"), which aren't stored.
- **Sessions: every log of one lift** (decided 2026-12-05 as the History screen, a tab of Lift detail since 2026-12-18; "Last sessions" with its 3 rows and "See all" go). Why every log: a log can be edited and deleted (section 4), so a typo in the 4th must be in reach. Separate from Progress: Progress answers "am I getting stronger?", Sessions "what did I log?". **Per lift**, not across lifts: a feed across lifts (a bottom tab) waits until a log can belong to a whole class (section 4, workout). Newest first, **grouped under month headers with the year** ("December 2026"), months without logs skipped: without the year, next December's "5 Dec" and this one's would read the same. Tapping a row opens the log to edit or delete.
- **A log can be deleted from its Sessions row** (decided 2026-12-27): swipe it left for a red "Delete", or long-press it for a menu with "Delete log" in red and a trash icon, the two ways iOS lists do it. Same gestures as hiding a lift, which stays ink: red means the data goes. "Delete log" in the edit form stays, since a swipe or a long-press can't be found by looking (section 4). VoiceOver gets a "Delete log" action on each row.
  - **Both ask first**, with the edit form's question ("Delete this log?", and what happens to the 1RM when the log set it, **P5**): there's no Undo for a log. Cancel leaves the row as it was.
  - After Delete the row fades and the others close the gap; a month left empty goes with its header. The 1RM at the top, the badges and the count in the tab follow at once.
  - Opening one row's "Delete" closes the row opened before. No delete on a full swipe: the red button is always a second, separate tap.

**Cases** (Sessions row)

| Log                               | Note             | Row                                     |
| --------------------------------- | ---------------- | --------------------------------------- |
| 113.5 × 5, 113.5 × 5, 113.5 × 9   | felt heavy, belt | 29 Nov · felt heavy, belt 113.5 × 9     |
| 112.5 × 5 × 3 sets                | (none)           | 26 Nov 112.5 × 5                        |
| 140 × 1, set the 1RM              | new PR!          | 12 Nov · new PR! PR 140 × 1             |
| 110 × 3, 115 × 2, 115 × 1         | (none)           | 115 × 2 (more reps wins the tie)        |
| pull-ups +16 × 3, +16 × 3, +0 × 9 | (none)           | 16 × 3                                  |
| pull-ups +0 × 12                  | (none)           | 0 × 12                                  |
| 5×5 @ 100 (set the 5RM), 1 @ 120  | (none)           | 3 Dec 5RM PR 100 × 5 (the record's set) |

**Cases** (the date line on the Lifts list; today 18 Dec 2026)

| Deadlift logs                                 | Line                 |
| --------------------------------------------- | -------------------- |
| one, dated 17 Dec                             | Last 17 Dec          |
| one dated 18 Dec (today)                      | Last 18 Dec          |
| dated 9 Dec, then one saved 20 Dec for 16 Dec | Last 16 Dec          |
| two on 16 Dec                                 | Last 16 Dec          |
| one, dated 12 Nov 2025                        | Last 12 Nov 2025     |
| none, 1RM set in onboarding                   | no line              |
| 9 Dec and 16 Dec, then 16 Dec deleted         | Last 9 Dec           |
| only 16 Dec, then deleted                     | no line              |
| 17 Dec set a new PR                           | Last 17 Dec (no tag) |

**Open questions**

- **E1 · The new-lifts marker** (parked 2026-12-15, with Add lift). New lifts from an update arrive hidden, with an in-app marker, not a system notification (that needs the permission and would land mid-class). Proposed: "Add lift · 3 new" on the row and "New" beside each in the sheet, gone the first time the sheet is opened, whether or not a lift is added. Open: is that the rule, and does a lift added by the next update get its own marker while the last one's is still showing?

## 8. Data and export

**Decided**

- Local-first storage and the sync-ready schema: see the product principles in `CLAUDE.md`.
- **CSV export is not in v0** (later, with custom lifts, when other boxes use the app). Few people use export; it's a trust signal ("your data is yours"), not a backup, since the app can't import a CSV. Starting idea for later: one row per set (`date, lift, set, weight_kg, reps, note`), the note repeated per set, deleted logs left out; the 1RM history still to decide.
- **Backup in v0 = the phone's own backup** (iCloud Backup on iPhone, Google auto backup on Android, 25 MB per app). Not covered: backups turned off, or switching between iPhone and Android. Before release: one real test (log, back up, restore on another phone, logs are there). Real backup/sync comes later with accounts (friends PR board).
- **The bodyweight is stored once** (2026-12-27), in the one-row `profile` table: the latest, no history. Pull-ups still store only the weight on the belt (+16; 1RM +20). A history can be its own table later without changing anything saved.
- **A log's date is a calendar day** (`2026-11-30`), not a moment in time: Monday's class stays Monday wherever the phone is (logged in New York, read back in Germany). "Today" is the phone's local date. Exact moments live in `createdAt` / `updatedAt` (sync later).

## 9. Progress (v0, with the rep PRs of section 5)

**Decided**

- **The question it answers: "Am I getting stronger?"**
- **No estimate per log.** The chart never runs Epley on a session's sets: it shows what was lifted and the 1RMs you accepted. Epley stays where it already is (the Set 1RM sheet, the first-log offer and the AMRAP sheet, section 5), so an AMRAP 113.5 × 8 never appears as "143.5" on the chart.
- **One chart: the 1RM history as a step line, and one point per log.** The 1RM history alone is too few points (3 in 3 months).
- **A log's point is the log's set** (section 7: its record's set, else its heaviest set), as lifted, labelled with its reps, with the log's badge ("PR", "5RM PR"). Following the same label shows progress without any formula: the 5s climb 95 → 100 → 105, the 1s are the PR steps.
- **Its own screen, opened from Lift detail** (G4). Lift detail stays as it is, plus a way in. The Progress screen holds the chart, the rep labels and the lift's records (1RM, 2RM, 3RM, 5RM). The list of logs is Lift detail's Sessions tab (section 7), not Progress.
- **Time range: 3 months / 1 year / All**, a small toggle above the chart, 3 months by default. The 1RM line enters from the left at the 1RM current on the range's first day (a 140 set 6 months ago is a flat line at 140 across the 3 months).
- **Few points: the same screen, with a hint** (G3). Progress always opens; with no logs it shows the 1RM line and "Log a session to see your progress." The first point appears after the first log.
- **Pull-ups use the same chart** (G6): points at the belt weight ("16 ×3"), bodyweight sets on the zero line with their reps ("BW ×12"). Bodyweight progress reads from the labels.
- **Drawn with `react-native-svg`, no chart library** (G7). Scales and axis ticks are plain functions in `src/domain/`, unit-tested; the view only draws.

**Cases** (a log's point)

| Log                             | Point                              |
| ------------------------------- | ---------------------------------- |
| 5×5 @ 100                       | 100, ×5                            |
| 110 × 3, 115 × 2, 115 × 1       | 115, ×2 (tie: more reps)           |
| 113.5 × 5, 113.5 × 5, 113.5 × 9 | 113.5, ×9 (AMRAP)                  |
| 140 × 1, set the 1RM            | 140, ×1, PR                        |
| 5×5 @ 100 (new 5RM), 1 @ 120    | 100, ×5, 5RM PR (the record's set) |

**Cases** (few points)

| Lift has                                | Progress shows                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------ |
| 1RM 130 (onboarding), no logs           | flat line at 130, "Log a session to see your progress."                              |
| no 1RM, no logs                         | no line, same hint                                                                   |
| logs, no 1RM (first-1RM offer declined) | the points, no line                                                                  |
| 1 log                                   | one point (and the line, if there's a 1RM)                                           |
| logs, none in the last 3 months         | 3 months: the line only, "No sessions in the last 3 months."; 1 year / All show them |
