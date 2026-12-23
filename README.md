# Cinematic Wedding · v0.6.1 · Dusk

Built on the supplied archive c0c1f9c4870876a5c8717b60d04ea2edfc1935ff.
The original README is preserved in ORIGINAL.md for provenance. Its setup details refer to the older version.

## Preview the site on Windows

Run these commands from the repository root with Node 24 and uv. The second command serves only the files that guests will receive.

```powershell
node check.mjs
uv run --no-project --python 3.11 python -m http.server 4321 --bind 127.0.0.1 --directory dist
```

Open [Vietnamese](http://127.0.0.1:4321/) or [English](http://127.0.0.1:4321/?lang=en). Stop with Ctrl+C. Run `node check.mjs` again after editing the source. It replaces `dist/` on every build.

For rapid local edits, omit `--directory dist` and refresh after changes. This serves your entire working directory, so keep it bound to localhost. The source preview includes an optional demonstration RSVP form. The public build disables it because there is no service to save replies.

## Deploy on a merged pull request

1. In [Pages settings](https://github.com/krdeft18/wedding_invitation/settings/pages), set **Build and deployment → Source → GitHub Actions**. Enable Actions in this repository. If the `github-pages` environment restricts deployment branches, allow `main`.
2. Push a branch to this repository and open a pull request into `main`. Review the diff and wait for **Check site**. For enforced checks, require that status and a pull request in the rules for `main`.
3. Merge the PR. Follow **Wedding Pages** in [Actions](https://github.com/krdeft18/wedding_invitation/actions). When publishing succeeds, check [the public invitation](https://krdeft18.github.io/wedding_invitation/) on a phone.

The workflow also tests PRs into `develop`. It publishes only after a PR merges into `main` and the merged commit passes the checks. Direct pushes, unmerged closures and merges into `develop` do not publish. A stale run skips publication if `main` has advanced. For a transient deployment failure, rerun the latest merged PR workflow. For rollback, merge a revert PR.

Use branches in this repository for release PRs. Fork PRs may receive read-only tokens. Only the deployment job requests Pages and OIDC write access. No personal token, hosting branch or committed build output is needed.

**Before sharing**, confirm permission to publish the source and assets. The supplied upstream archive included no license file. Replace the sample details below. Keep guest lists, secrets and private photos outside the repository. The workflow uploads only the site files and configured media, but the entire deployed `wedding.json` is readable, even fields hidden in the UI. Files committed to a public repository are also public.

## Customize wedding.json

All content here is public. Use fictional data during development. Replace the sample names, family details, story, lunar labels, photos, venues, times and map pins before sharing. Coordinates are illustrative. No real phone or Zalo number is bundled.

- Language defaults to vi. Each translated phrase is [Vietnamese, English]. The language link reloads the page, resetting the preview. Use short display names for the hero.
- Events use unique URL-safe ids. Add or duplicate an event for a separate ceremony. Enter ISO start and end with explicit offsets. The display uses timezone. Keep the offset, local schedule rows [HH:mm, Vietnamese, English] and manually entered lunar labels consistent. Set `coverEvent` to the ID to feature on the cover and countdown. If omitted, the first event is featured. Once it ends, the next unfinished event takes over. Calendar export uses UTC and a one-hour reminder. Print the program with the PDF button.
- Set contact.phone to your public contact number including country code, and contact.zalo to a Zalo phone identifier. Blank fields hide those buttons. Test every map pin, address, call and calendar link.
- Replace media.hero with landscape WebP, heroMobile with a separate portrait crop if available, and portrait with your story photo. Both hero slots currently share one image. Set focus to a CSS object position. Add gallery entries with src, optional thumb, optional focus and bilingual caption. Full images open by tap and support arrows, swipe, slideshow and Escape.
- media/dawn.mp3 is an original synthesized instrumental loop. Volume ranges from 0 to 1. Set playOnOpen to false for opt-in playback or music to an empty string to remove the control. The venue shortcut skips the soundtrack. Some phones require a separate tap. The included silent MP4 is a sample montage of the three supplied images. Replace film and poster with your own media. Video pauses the soundtrack.
- Theme keys map to CSS variables. Google Fonts are requested online. The layout uses system fallback fonts offline. Use motion.enabled, petals (0–40 recommended), parallax (0–1), zoomSeconds, revealSeconds and grain to tune motion. System reduced motion takes precedence.
- Sections can be switched off individually. The public build always sets sections.rsvpPreview to false. Preview input stays in the page and is never sent or stored. There is no guest database or personalized invitation service in this release.

## Verification

`node check.mjs` validates event configuration, builds the site, checks syntax, tests bilingual markup and verifies map destinations, calendar exports and countdown behavior. Static assets must use relative paths under `img/` or `media/`. Keep new runtime modules in the public file list in `scripts/build.mjs`.

Run the same browser checks as CI after building.

```powershell
uv run --no-project --python 3.11 --with playwright==1.55.0 python -m playwright install chromium
uv run --no-project --python 3.11 --with playwright==1.55.0 python tests/browser.py
```

The test serves `dist/` under `/wedding_invitation/` and checks Vietnamese and English at mobile and desktop widths. Before sending real invitations, also test Safari and Android, audio, photo crops, calendar imports and print layout.

## Dusk edition changes

Replace img/cover.webp with a landscape portrait. The demonstration uses an AI-generated couple. The faces should be on the right, with dark open space on the left for names. In wedding.json use media.coverFocus and media.coverMobileFocus to control the crop independently. Adjust the final gallery and memories image positions too if needed. The opening displays the event matching coverEvent (initially the reception).

Edit memories to add real years, photos, bilingual titles and short stories. Set memories to [] to use the original static story paragraphs and portrait. Edit dedication for the line in the hero and footer. The year buttons are generated from the list. dusk.css supplies the visual overrides and js/book.js manages the cover and story. If you already customized v0.6, preserve a copy of your configuration and merge the new fields without overwriting your data.

Optional standalone export with Node 24 from the project directory

    node build-preview.mjs

Open Dusk.html in a browser. Rebuild after edits. The exported file embeds all sample media. Internet access is needed for web fonts and external services.
