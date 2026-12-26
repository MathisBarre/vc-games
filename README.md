# VC Games

A curated list of free games that run in the browser, in English (`/`) and French (`/fr/`).
Live: https://vc-games.mathisbarre.com/ (set the address in `data/site.json`)

## Edit the list

- `data/games.js`: one entry per game (French description, genres, technology, creator, repository).
- `data/en.json`: English description (and name, when it differs) per game id.
- `data/languages.json`: languages each game is available in (ISO 639-1 codes).
- `data/added.json`: when each game was added (UTC). The home page lists the newest first.
- `captures/<id>.jpg`: 16:9 thumbnail, 960x540. The build converts it to WebP.
  `node tools/capture-thumbnail.mjs <id>` takes one straight to WebP (needs Playwright, Chrome and ffmpeg).

- `videos/<id>.mp4`: optional short muted preview, played on hover (desktop) or when the card reaches the middle of the screen (touch). `node tools/record-preview.mjs <id>` records one (needs `npm i playwright-core`, Chrome and ffmpeg).
- `videos/<id>-full.mp4`: optional full video shown with controls on the game's page.
- `data/videos.json`: the creator's post on X for a game; the game's page embeds it on click.

Then regenerate the pages:

```bash
node build.mjs
```

The build has no dependencies. It writes `index.html`, `fr/index.html`, `sitemap.xml` and `robots.txt`; do not edit those by hand. `cwebp` is used for thumbnails when it is installed.

Icons are from [Lucide](https://lucide.dev) (ISC). The font is [Outfit](https://fonts.google.com/specimen/Outfit) (OFL), self-hosted.
