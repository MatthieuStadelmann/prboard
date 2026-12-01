# prboard

PR Board: a free, local-first app for the strength part of CrossFit classes (1RM percentages, plate loading, an after-class log and PR detection).

## Setup

1. `npm install`
2. **Fonts.** General Sans is free but its licence doesn't allow sharing the files in a public repo, so they aren't in git. Download the family from [Fontshare](https://www.fontshare.com/fonts/general-sans) and copy these three files from `Fonts/OTF/` into `assets/fonts/`:
   - `GeneralSans-Regular.otf`
   - `GeneralSans-Medium.otf`
   - `GeneralSans-Semibold.otf`

   Fragment Mono (SIL Open Font License, `assets/fonts/FragmentMono-OFL.txt`) is already there.

3. `npm start`

## Checks

`npm run typecheck`, `npm run lint`, `npm test`
