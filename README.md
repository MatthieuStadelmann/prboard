# PR Board

![A minimal strength log for the box. A free, open-source app to keep track of your progress. It also works out every percentage of your 1RM and the plates for each side of the bar. Coming soon to iPhone and Android.](docs/readme/hero.png)

<p align="center"><a href="https://prboard.app"><b>prboard.app</b></a></p>

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/setOneRepMax.webp" width="220" alt="120 kg for 5 reps gives an estimated 1RM of 140 kg." /><br />
      <b>Add your 1RM.</b><br />
      Not sure? Enter your best set, PR Board does the maths.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/logSession.webp" width="220" alt="Logging 3 sets of 3 at 75%, 112.5 kg; the last set was 2 reps." /><br />
      <b>Log your session in a few taps.</b><br />
      Pick sets, reps and a percentage to fill in every set.
    </td>
    <td align="center" width="33%" valign="top">
      <img src="site/public/screens/prSheet.webp" width="220" alt="A new PR: a 157.5 kg back squat; the 1RM was 150 kg." /><br />
      <b>Never miss a PR.</b><br />
      Save your session and PR Board tells you when you beat your best.
    </td>
  </tr>
</table>

**Is PR Board really free?** Yes. No ads and nothing to buy.

**Where is my data?** Only on your phone. It works offline and needs no account.

**How is my 1RM estimated?** PR Board uses the [Epley formula](https://en.wikipedia.org/wiki/One-repetition_maximum#Estimating_1RM).

**What counts as a PR?** Your heaviest single and your best weight for 2, 3 or 5 reps.

## Development

```sh
npm install
npm run ios     # or android: once, and after adding a native dependency
npm start
```

Add the ABC Areal font files to `assets/fonts/` first: their licence keeps them out of git. Fonts, checks, end-to-end tests and releases: [docs/development.md](docs/development.md).

## Licence

Code under the [MIT licence](LICENSE). The PR Board name, logo, icons and share image aren't covered: give a fork its own.
