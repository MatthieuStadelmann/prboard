# PR Board

![A minimal strength log for the box. A free, open-source app that tracks your progress and works out the plates on each side of the bar for every percentage of your 1RM. Coming soon to iPhone and Android.](docs/readme/hero.png)

<p align="center"><a href="https://prboard.app"><b>prboard.app</b></a></p>

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/lifts.webp" width="220" alt="The list of strength lifts, each with its 1RM." /><br />
      <b>Pick your lifts.</b><br />
      There are 15, from back squat to snatch. Hide the ones you skip.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/movement.webp" width="220" alt="A figure at the bottom of a clean, the bar on its shoulders." /><br />
      <b>See how a lift goes.</b><br />
      Clean or power clean? A moving figure shows you each one.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/setOneRepMax.webp" width="220" alt="120 kg for 5 reps gives an estimated 1RM of 140 kg." /><br />
      <b>Add your 1RM.</b><br />
      Not sure? Enter a heavy set of up to 8 reps to get an estimate.
    </td>
  </tr>
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/logSession.webp" width="220" alt="Logging 3 sets of 3 at 75%, 112.5 kg; the last set was 2 reps." /><br />
      <b>Log your session.</b><br />
      Pick your sets, reps and percentage to fill in the weights. Then change any set that went differently.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/prSheet.webp" width="220" alt="A new PR: a 157.5 kg back squat; the 1RM was 150 kg." /><br />
      <b>Never miss a PR.</b><br />
      PR Board tells you when you beat your 1RM or your best 2, 3 or 5 reps.
    </td>
  </tr>
</table>

**Is PR Board really free?** Yes. No ads and nothing to buy.

**Where is my data?** On your phone. PR Board works offline and needs no account.

**How is my 1RM estimated?** From the weight and reps you enter, using the [Epley formula](https://en.wikipedia.org/wiki/One-repetition_maximum#Estimating_1RM). Olympic lifts take a heavy single instead.

**What counts as a PR?** Your heaviest weight for 1, 2, 3 or 5 reps.

## Development

```sh
npm install
npm run ios     # or android: once, and after adding a native dependency
npm start
```

Add the ABC Areal font files to `assets/fonts/` first: their licence keeps them out of git. Fonts, checks, end-to-end tests and releases: [docs/development.md](docs/development.md).

## Licence

Code under the [MIT licence](LICENSE). The PR Board name, logo, icons and share image aren't covered: give a fork its own.
