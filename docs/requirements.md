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
- Plates: 25, 20, 15, 10, 5, 2.5, 1.25, 1, 0.5 kg, treated as unlimited.
- Loads round to the **nearest** 1 kg total (smallest plate 0.5 × 2).
- Breakdown is per side, heaviest first, using the **fewest plates** (not "biggest first": 1.5 per side is 1 + 0.5).
- A load below the bar shows the bar and "Empty bar" (from the Lift detail design).

**Cases**

| Input                 | Expected                   |
| --------------------- | -------------------------- |
| round `60`            | `60`                       |
| round `61.4`          | `61`                       |
| round `61.6`          | `62`                       |
| round `100 * 0.65`    | `65` (float noise ignored) |
| plates for 60, bar 20 | per side `[20]`            |
| plates for 23, bar 20 | per side `[1, 0.5]`        |
| plates for 20, bar 20 | per side `[]` (empty bar)  |

**Open questions**

- **L1** Halfway: `61.5` → `62` (heavier) or `61`?
- **L2** Who rounds and clamps? Does `buildPlateBreakdown` accept any number, or only a rounded load ≥ bar (and the % table does the work)?
- **L3** Collars: ignore them, or count a weight (CrossFit competition collars are 2.5 kg each)?
- **L4** Two breakdowns with the same plate count: which one wins? Is there even such a case with this plate set? Find one or prove there isn't.
- **L5** Biggest load the app must handle? (Sets a sane stepper max and a test.)

## 2. 1RM (`src/domain/oneRepMax.ts`)

**Decided**

- Epley: `weight × (1 + reps / 30)`, rounded to 2.5 kg for now (**O1** asks whether to switch to 1 kg).
- 1 rep = **tested**, the weight itself. More reps = **estimated**.
- A lift can exist without a 1RM; its empty state prompts to set one.

**Cases**

| Input      | Expected                          |
| ---------- | --------------------------------- |
| 140 kg × 1 | `{ kg: 140, source: 'tested' }`   |
| 100 kg × 5 | Epley 116.67 → rounded per **O1** |

**Open questions**

- **O1** Estimate rounds to 1 kg (like loads) or 2.5 kg (current `CLAUDE.md`)? Nearest or down? An estimate rounded _up_ flatters you.
- **O2** Epley is unreliable above ~10 reps. Allow any reps, cap, or refuse to estimate past 10?
- **O3** `reps = 0` or weight below the bar: can the UI even produce that? If yes, what happens?
- **O4** Does a lift keep one current 1RM, or a history (needed for "Tested 12 Nov" and for undoing a PR)?

## 3. % table (`src/domain/percentTable.ts`)

**Decided**

- Rows 60, 65, … 95 % (8 rows), each with kg and plates per side.

**Open questions**

- **T1** Based on whichever 1RM is current, tested or estimated? Does the screen say which?
- **T2** Two rows can round to the same kg with a small 1RM (e.g. 30 kg × 60 % and × 65 %). Show both, or merge?
- **T3** Bar toggle: remembered per lift, globally, or reset every time the screen opens?

## 4. Log session

**Decided**

- Logged after class, from memory: see the product principles in `CLAUDE.md`.
- Schemes: "Sets × reps @ %" (pre-fills every set with the computed weight) and "Build to heavy" (reps 1 / 2 / 3 / 5).
- Fields: scheme, sets, note, date (default today).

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
