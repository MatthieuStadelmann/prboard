---
name: readme-sync
description: Keep the site's and the README's phone images, and the README's text, in step with
  the app and the website. Use after
  any change to a screen the README shows (Lift detail, PR sheet, Log session, Set 1RM
  and the components they use), to src/theme.ts, src/strings.ts, src/components/, to the
  site's look (site/public/styles.css) or to the landing page's copy
  (site/src/pages/index.astro), before committing.
---

# README sync

The website and the README show the app's screens as committed images:
`site/public/screens/<screen>.webp`, one phone each (`<screen>-dark.webp` for the site's dark theme), used by the landing page and the README
alike. They're rendered from the hidden page `/app-screens/`, which renders the app's own
screens when the site builds; `docs/readme/hero.png` is the landing page's hero. Nothing
updates them by itself, and the README also repeats the site's copy as plain text. This
skill brings images and text back in step, in the same branch and commit series as the
change that moved them.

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
   node scripts/render-screen-images.mjs http://localhost:4322
   ```

   It rewrites two WebPs per screen on `/app-screens/`, light and dark, in `site/public/screens/`
   (`liftDetail`, `lifts`, `movement`, `prSheet`, `logSession`, `setOneRepMax`), then `docs/readme/hero.png`
   from the landing page with those new images in it. The preview still serves the old
   WebPs until the next `site:build`.

3. **Look at what changed.** `git status site/public/screens/ docs/readme/` lists the
   images that differ; open each one and check it shows what the change meant to show (and
   nothing cut off). An image can differ by a few pixels with no visible change: keep it
   anyway, it's the current render.

4. **Sync the text.** The README repeats the landing page's copy. Compare and copy over,
   word for word:

   - each feature's `title` and `lead` → the bold line and the line under it in the
     README's table, in the same order;
   - each `faqs` entry → a `**question** answer` line (the Epley link stays a link);
   - the hero's headline, line and "Coming soon" text → the hero image's alt text;
   - each feature's `screenLabel` (without the "PR Board: " prefix) → its image's `alt`.

   A feature added or removed on the site means a column added or removed in the table. A
   new screen goes in `site/src/appScreens/appScreens.tsx`; the script renders every screen
   there and names the image after it.

5. **Commit** the images and the README together, as their own commit on the same branch:
   `docs(readme): images and copy in step with <the change>`. The site deploys the new
   WebPs with that commit.

6. **Stop the preview server** you started (by its process id).

## Not in scope

The share image `site/public/og.png` comes from `scripts/og-image.html` and is rendered by
hand (command inside that file); this skill doesn't touch it.
