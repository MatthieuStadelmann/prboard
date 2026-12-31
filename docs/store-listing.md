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
`calculator,weightlifting,strength,squat,deadlift,bench,press,snatch,clean,jerk,pull-up,workout,gym`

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
Don't know your 1RM? Estimate it from a set of up to 8 reps. Olympic lifts take a heavy single instead.

15 LIFTS
Back squat, front squat, overhead squat, deadlift, bench press, strict press, push press, thruster and strict pull-up. Snatch, power snatch, clean, power clean, jerk, and clean and jerk. Hide the ones you skip. A moving figure shows you each lift.

YOUR DATA STAYS ON YOUR PHONE
Free. No account, no ads, no tracking.

Light and dark theme. Weights in kg.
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

Apple asked for this on 2026-12-08 (guideline 2.1, "Information Needed - New App Submission"). It goes in the reply and in the Notes field of App Review Information, with a screen recording made on a real iPhone, starting with the app's launch.

```
1. Screen recording
Attached. It was recorded on a physical iPhone and starts with launching the app. PR Board has no account, no user-generated content shared with others, and no paid content.

2. Purpose and audience
PR Board is a strength log for people who train with a barbell, in a gym or in group classes. Workouts are often written as percentages of a one-rep max (1RM), for example "5 x 3 at 80%". People then have to work out the weight and the plates to put on each side of the bar. PR Board does that for them. It also keeps their sessions and tells them when they beat their 1RM.

3. How to use the main features
No login or sample files are needed.
- Tap "Get started" to see the list of lifts.
- Open "Back Squat", tap "Set 1RM", enter 140 and save. The weights and plates for each percentage appear.
- Tap "Log session", choose sets, reps and percentage, then "Save session".
- To see a personal record: log one rep at a weight above the 1RM, for example 145 kg. A sheet offers it as the new 1RM.
- The "Sessions" tab shows past sessions. The "Movement" tab shows an animated figure of the lift.
- The "..." button on the list of lifts opens the settings, with the theme and the privacy policy.

4. External services
None. The app works offline and stores all data on the device. It has no analytics, ads, authentication, payment or AI services. The only links open our privacy policy in the browser and an email to us for feedback.

5. Regional differences
None. The app works the same in all regions. It is in English and weights are in kilograms.

6. Regulated industry or protected material
The app is not in a regulated industry and gives no medical advice. The font, ABC Areal by Dinamo, is used under its licence, which allows use in apps.

7. In-App Purchase
None. The app is free.
```

## Screenshots

6.9" iPhone (1320 × 2868), in this order: Lift detail, Log session, PR sheet, Lifts list, Movement. No Welcome screen: guideline 2.3.3 wants the app in use, not a splash screen.
