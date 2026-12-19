---
name: readme-sync
description: Keep the README's images and text in step with the app and the website. Use after
  any change to a screen the README shows (Lift detail, PR sheet, Log session, Set 1RM
  and the components they use), to src/theme.ts, src/strings.ts, src/components/, to the
  site's look (site/public/styles.css) or to the landing page's copy
  (site/src/pages/index.astro), before committing.
---

# README sync

The website's phones update by themselves: the site renders the app's own screens when it
builds, and every push to main that touches `src/` or `site/` redeploys it. The README
can't: GitHub shows it from committed PNGs and plain text. This skill brings both back in
step, in the same branch and commit series as the change that moved them.

## When it applies

Run it when the branch changes any of these:

- the views the site renders (`site/src/appScreens/appScreens.tsx` lists them: `LiftDetailView`,
  `PrOfferView`, `LogSessionView`, `SetOneRepMaxView`), or a component, string or format
  helper they use;
- `src/theme.ts` (colours, fonts, spacing);
- `site/public/styles.css` (the hero image shows the site itself);
- the copy in `site/src/pages/index.astro` (`features`, `faqs`, the hero).

Skip it for changes no screen shows (services, repositories, other screens, tests).

## Steps

1. **Build and serve the site** from the branch's worktree. The ABC Areal WOFF2s must be in
   `site/public/fonts/` (gitignored), or the images come out in Arial: check with
   `ls site/public/fonts/{ABCAreal-Regular,ABCAreal-Medium,ABCAreal-Bold,ABCArealSemiMono-Regular}.woff2`: all four must be listed. If any is missing, stop and ask Matthieu. The script also stops when a font fails to load.

   ```sh
   npm run -s site:build && npm run site:preview -- --port 4322
   ```

   (Port 4321 is often taken by another session; any free port works.)

2. **Render the images** (macOS, Google Chrome):

   ```sh
   node scripts/render-readme-images.mjs http://localhost:4322
   ```

   It rewrites `docs/readme/hero.png` and one PNG per feature phone (`prSheet.png`,
   `logSession.png`, `setOneRepMax.png`).

3. **Look at what changed.** `git status docs/readme/` lists the images that differ; open
   each one and check it shows what the change meant to show (and nothing cut off). A PNG
   can differ by a few pixels with no visible change: keep it anyway, it's the current
   render.

4. **Sync the text.** The README repeats the landing page's copy. Compare and copy over,
   word for word:

   - each feature's `title` and `lead` → the bold line and the line under it in the
     README's table, in the same order;
   - each `faqs` entry → a `**question** answer` line (the Epley link stays a link);
   - the hero's headline, line and "Coming soon" text → the hero image's alt text;
   - each feature's `screenLabel` (without the "PR Board: " prefix) → its image's `alt`.

   A feature added or removed on the site means a column added or removed in the table, and
   a new phone image (the script names it after the feature's `screen`).

5. **Commit** the images and the README together, as their own commit on the same branch:
   `docs(readme): images and copy in step with <the change>`.

6. **Stop the preview server** you started (by its process id).

## Not in scope

The share image `site/public/og.png` comes from `scripts/og-image.html` and is rendered by
hand (command inside that file); this skill doesn't touch it.
