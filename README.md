# Dusk · Five wedding invitations

The root URL opens a bilingual invitation chooser. Send the individual links below to guests. Each link opens its own envelope and shows just one event. The pages are public and anyone can visit the chooser.

| Invitation | Guest link |
| --- | --- |
| Lễ vu quy | https://krdeft18.github.io/wedding_invitation/bride_ceremony/ |
| Bữa cơm thân mật | https://krdeft18.github.io/wedding_invitation/bride_party/ |
| Tiệc thành hôn | https://krdeft18.github.io/wedding_invitation/wedding_reception/ |

Two additional links are public but omitted from the chooser.

| Invitation | Direct link |
| --- | --- |
| Bữa cơm thân mật | https://krdeft18.github.io/wedding_invitation/bride_party_friends/ |
| Tiệc thành hôn | https://krdeft18.github.io/wedding_invitation/wedding_reception_friends/ |

On these links, tap the DSC4438 portrait anywhere to see the formal invitation and date. Open the envelope on that second screen to reach the countdown. Edit the photo or greeting in `wedding.json` under `friends`. Each link reuses its original event, including the date and map. The two family locations come from `families[].location` on all five links.

Append `?lang=en` to any link for English. All five folders and the chooser are published together by the existing Wedding Pages workflow. The build writes one event per invitation and shares the photos, music, styles and scripts across all five.

## Preview the site on Windows

Run these commands from the repository root with Node 24 and uv. The second command serves only the files that guests will receive.

```powershell
node check.mjs
uv run --no-project --python 3.11 python -m http.server 4321 --bind 127.0.0.1 --directory dist
```

Open [Vietnamese](http://127.0.0.1:4321/) or [English](http://127.0.0.1:4321/?lang=en). Stop with Ctrl+C. Run `node check.mjs` again after editing the source. It replaces `dist/` on every build.

To test the exact published paths, use [the chooser](http://127.0.0.1:4321/) or open the same suffix locally, e.g. [the family gathering](http://127.0.0.1:4321/bride_party/).

For rapid local edits using query links, omit `--directory dist` and refresh after changes. This serves your entire working directory, so keep it bound to localhost. The source preview includes an optional demonstration RSVP form. The public build disables it because there is no service to save replies.

To export one invitation as a portable file, pass its folder name after the output file.

```powershell
node build-preview.mjs "$HOME/Downloads/bride-party-friends.html" bride_party_friends
node build-preview.mjs "$HOME/Downloads/wedding-reception-friends.html" wedding_reception_friends
```

## Deploy on a merged pull request

1. In [Pages settings](https://github.com/krdeft18/wedding_invitation/settings/pages), set **Build and deployment → Source → GitHub Actions**. Enable Actions in this repository. If the `github-pages` environment restricts deployment branches, allow `main`.
2. Push a branch to this repository and open a pull request into `main`. Review the diff and wait for **Check site**. For enforced checks, require that status and a pull request in the rules for `main`.
3. Merge the PR. Follow **Wedding Pages** in [Actions](https://github.com/krdeft18/wedding_invitation/actions). When publishing succeeds, check [the public invitation](https://krdeft18.github.io/wedding_invitation/) on a phone.

The workflow also tests PRs into `develop`. It publishes only after a PR merges into `main` and the merged commit passes the checks. Direct pushes, unmerged closures and merges into `develop` do not publish. A stale run skips publication if `main` has advanced. For a transient deployment failure, rerun the latest merged PR workflow. For rollback, merge a revert PR.

Use branches in this repository for release PRs. Fork PRs may receive read-only tokens. Only the deployment job requests Pages and OIDC write access. No personal token, hosting branch or committed build output is needed.

**Before sharing**, confirm permission to publish the source and assets. The supplied upstream archive included no license file. Replace the sample details below. Keep guest lists, secrets and private photos outside the repository. The workflow uploads only the site files and configured media, but the entire deployed `wedding.json` is readable, even fields hidden in the UI. Files committed to a public repository are also public.

## Customize wedding.json

Edit the source `wedding.json` once and rebuild. Changes made directly to `dist/` disappear on the next build.

- Language defaults to vi. Each translated phrase is [Vietnamese, English]. The language link reloads the page, resetting the preview. Use short display names for the hero.
- Each event ID becomes its folder name. Start with a lowercase letter and use only lowercase letters, digits, underscores and hyphens. Keep IDs stable after sharing.
- Set ISO start and end times with explicit offsets. The cover, countdown and venue show the event start in the configured timezone. The end is used by Google Calendar and the countdown. Update lunar labels manually. The PDF button prints only the chosen event.
- The Google Maps button uses the exact saved location link. Keep the coordinates consistent with it. The copy button copies the address alone.
- Set contact.phone to your public contact number including country code, and contact.zalo to a Zalo phone identifier. Blank fields hide those buttons. Test every map pin, address, call and calendar link.
- The sealed invitation and footer use `media.cover`. The page after opening uses `media.hero` and optionally `media.heroMobile`. The envelope uses a still portrait. The Meliá scene keeps its slow zoom after opening. Adjust `coverFocus` and `coverMobileFocus` for the envelope, and `focus` and `mobileFocus` for the scenery. Set `motion.zoomSeconds` for each direction of the movement. Reduced-motion mode keeps the scene still. Names come from `couple` and initials from `monogram`.
- media/dawn.mp3 is an original synthesized instrumental loop. Volume ranges from 0 to 1. Set playOnOpen to false for opt-in playback or music to an empty string to remove the control. The venue shortcut skips the soundtrack. Some phones require a separate tap.
- Theme keys map to CSS variables. Google Fonts are requested online. The layout uses system fallback fonts offline. Use motion.enabled, petals (0–40 recommended), parallax (0–1), zoomSeconds, revealSeconds and grain to tune motion. System reduced motion takes precedence.
- Sections can be switched off individually. The public build always sets sections.rsvpPreview to false. Preview input stays in the page and is never sent or stored. There is no guest database or personalized invitation service in this release.

## Photo quality and preview

The browser selects a JPEG from `media.coverVariants` using the 3:2 photo's displayed size and the screen's pixel density. The supplied images are 2400, 4096 and 6000 pixels wide. Keep the width keys equal to the actual image widths. The fallback and the portable HTML use the 4096-pixel file. Album entries with the same path automatically share the responsive cover. For a single replacement photo, change `media.cover`, update its gallery paths and remove `coverVariants`.

Keep full camera files outside a public Git repository. The site only needs the web sizes. To confirm what guests receive, rebuild with `node check.mjs` before serving `dist/`. This prints the selected paths. Restarting the web server alone leaves an older build in place. For an updated standalone HTML run `node build-preview.mjs` again.

## Verification

`node check.mjs` validates event configuration, builds the site, checks syntax, tests bilingual markup and verifies map destinations, Google Calendar links and countdown behavior. Static assets must use relative paths under `img/` or `media/`. Keep new runtime modules in the public file list in `scripts/build.mjs`.

Run the same browser checks as CI after building.

```powershell
uv run --no-project --python 3.11 --with playwright==1.55.0 python -m playwright install chromium
uv run --no-project --python 3.11 --with playwright==1.55.0 python tests/browser.py
```

The test serves `dist/` under `/wedding_invitation/` and checks Vietnamese and English at mobile and desktop widths. Before sending real invitations, also test Safari and Android, audio, photo crops, calendar imports and print layout.

## Change the sideways album

Copy your photos into `img/`. In `wedding.json`, replace the entries inside `media.gallery` in display order. The first image starts in the center. The seven photos use 2:3 cards. The six portrait photos fit the cards exactly. The landscape photo uses a custom horizontal focus to keep the bride in view. The fullscreen viewer shows the entire frame in both orientations. Each entry looks like this.

```json
{
  "src": "img/album/_DSC4587.jpg",
  "thumb": "img/album/cards/_DSC4587.webp",
  "focus": "50% 27%",
  "caption": ["Trung Hiếu & Hương Liên", "Trung Hiếu & Hương Liên"]
}
```

Use forward slashes and match the filename case. The optional `focus` sets the position within the cropped card, horizontal then vertical. A larger first percentage shows more of the right side. For large albums, set an optional `thumb` path per entry for a smaller card image. Tapping the center opens the full `src` uncropped. Swipe, use the arrows or select a dot to change photos. An empty list hides the album. One photo hides navigation.

The optional `alt` pair describes the image in Vietnamese and English for screen readers. When changing a photo, update both paths, its caption and its description. The `img/new_for_album/` directory is for camera originals. Only commit the web copies under `img/album/` and `wedding.json`. Run `node check.mjs` after changing paths.

Optional standalone export with Node 24 from the project directory

    node build-preview.mjs

Open Dusk.html in a browser. Rebuild after edits. The exported file embeds all media and uses query links to switch invitations. It hides the demo RSVP just like the published build. Internet access is needed for web fonts and external services.
