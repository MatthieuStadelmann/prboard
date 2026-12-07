# Store listing

What goes into App Store Connect (and later Google Play). Plain lifter words, no
gym-brand names, gender-neutral (bars are "20 or 15 kg"). Screenshots come from
`.maestro/store/screenshots.yaml`.

## Text

**Name** (30): PR Board: 1RM & Plates

**Subtitle** (30): Barbell percentages & PR log

**Promotional text** (170, can change without a review):
Every percentage of your 1RM with the plates to load per side, and a workout log that spots your PRs. Free. No account, no ads, no tracking.

**Keywords** (100, comma-separated, no spaces; words already in the name or subtitle are left out):
`calculator,percent,max,weightlifting,strength,training,squat,deadlift,bench,press,workout,tracker`

**Description** (4000):

```
PR Board is a free strength log for class: the weight for every percentage of your 1RM, the plates to load, and a log that spots your PRs.

PLATE CALCULATOR
Enter your 1RM once. See every percentage from 60 to 95% as a weight you can load, with the plates for each side. Bar 20 or 15 kg.

WORKOUT LOG
After class, pick sets, reps and percentage, and every set fills in. Change the one set that was different, and save. No percentage that day? Switch to kg and type your weights.

AUTOMATIC PRS
Lift a heavier single and PR Board offers it as your new 1RM. Your best sets of 2, 3 and 5 reps are marked too.

1RM CALCULATOR
Don't know your 1RM? Estimate it from a set you did.

YOUR DATA STAYS ON YOUR PHONE
Free. No account, no ads, no tracking.

Back squat, front squat, deadlift, bench press, strict press and strict pull-up. Weights in kg.
```

## Settings

- **Support URL:** https://prboard.app
- **Privacy policy URL:** https://prboard.app/privacy
- **Contact email:** hello@prboard.app
- **Category:** Health & Fitness
- **Price:** free
- **App Privacy:** Data Not Collected
- **Age rating:** every answer "None" / "No" (4+)
- **Encryption:** answered in `app.json` (`usesNonExemptEncryption: false`)

## Notes for the reviewer

```
No account or sign-in. Tap "Get started", open Back Squat, tap "Set 1RM" and enter 140. The percentage table and plates appear. "Log session" saves a workout; a heavier single (e.g. 145 × 1) shows the PR sheet. All data stays on the device.
```

## Screenshots

6.9" iPhone (1320 × 2868), in this order: Lift detail, Log session, PR sheet, Lifts list, Welcome.
