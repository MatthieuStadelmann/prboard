# prboard

PR Board: Percentages, Plates & PRs. A free, local-first 1RM app for your box (1RM percentages, plate loading, a workout log and PR detection). Website: [prboard.app](https://prboard.app).

## Setup

1. `npm install`
2. **Fonts.** ABC Areal is free (Dinamo's free fonts licence), but the licence forbids putting the files in a public repository or on a public server, so they aren't in git. Download it from [Dinamo](https://abcdinamo.com/typefaces/areal) and copy these five files, unchanged (the licence also forbids converting them), into `assets/fonts/`:
   - `ABC Areal/TTF/ABCAreal-Regular.ttf`
   - `ABC Areal/TTF/ABCAreal-Medium.ttf`
   - `ABC Areal/TTF/ABCAreal-Bold.ttf`
   - `ABC Areal Semi Mono/TTF/ABCArealSemiMono-Regular.ttf`
   - `ABC Areal Semi Mono/TTF/ABCArealSemiMono-Medium.ttf`

   The same files render the app icons (`swift scripts/render-icons.swift assets/fonts/ABCAreal-Medium.ttf assets`) and the website's share image (`scripts/og-image.html`, render command inside); only the rendered PNGs are committed.

3. Build the dev client once (and again after adding a native dependency): `npm run ios` or `npm run android`. iOS needs the iOS platform installed in Xcode › Settings › Components.
4. `npm start`

## Checks

`npm run typecheck`, `npm run lint`, `npm test`

## End-to-end tests

[Maestro](https://maestro.mobile.dev) flows in `.maestro/`, one per requirements section (onboarding, Lifts list, Lift detail, Log session, PR detection). Each starts from a fresh install and opens the dev build on the local Metro.

1. Install Maestro: `brew install mobile-dev-inc/tap/maestro`
2. Start a simulator or emulator with the dev build installed, and `npm start`.
3. Android only: `adb reverse tcp:8081 tcp:8081`
4. `npm run e2e` (all flows) or `maestro test .maestro/log-session.yaml` (one).

The flows wipe the app's data. Don't edit `src/` while they run: Fast Refresh reloads the app mid-flow.

## Release (TestFlight)

`npx testflight` builds the app on EAS and uploads it to TestFlight; the build number goes up by itself (`eas.json`). EAS talks to Apple with an App Store Connect team API key (Admin), not an Apple login, so it works with a security key as second factor. Keep the `.p8` outside the repo and pass it in the environment:

```sh
EXPO_ASC_API_KEY_PATH=/path/to/AuthKey_<KEY_ID>.p8 EXPO_ASC_KEY_ID=<KEY_ID> \
EXPO_ASC_ISSUER_ID=<ISSUER_ID> EXPO_APPLE_TEAM_ID=<TEAM_ID> EXPO_APPLE_TEAM_TYPE=INDIVIDUAL \
npx testflight
```

To upload a build that's already done: the same variables with `npx eas-cli submit -p ios --latest`.

The Areal files must be in `assets/fonts/` on the machine you run it from: they aren't in git, and `.easignore` (used instead of `.gitignore` for the upload) lets them through. Keep `.easignore` in step with `.gitignore`.

## Licence

The code is under the [MIT licence](LICENSE). The licence doesn't cover the PR Board name, logo or app icon (`assets/icon.png`, `assets/android-icon-*.png`, `assets/splash-icon.png`, and the icons and share image in `site/`): if you publish a fork, give it your own name and icon.
