# Showcase Bingo

A bingo card generator for gaming showcase events — The Game Awards, Nintendo
Directs, Xbox showcases, PlayStation State of Play, Summer Game Fest, and a
generic mode. Cards auto-generate from a mix of normal predictions and memes;
mark squares as they happen during the show and race to a line.

Live app: https://frontalspy.github.io/gameawards-bingo/

Originally built as a Muse Space on 2026-12-10, exported here as a standalone
repo project.

## Run it

React 19 + Vite + TypeScript, Biome, Vitest. Builds to a static folder with no backend.

```bash
npm install
npm run dev       # dev server
npm run build     # typecheck + static site in dist/ (relative base: host it anywhere)
npm test          # vitest
npm run check     # biome
```

## Features

- **Six event presets** picked from a dropdown, each dealing from its own
  square pool plus a shared filler pool and its own FREE-space icon and line:
  - The Game Awards 2026 — built on the 85 square texts from gamedle.wtf's
    GOTY 2026 bingo, plus confirmed-appearance and rumour squares added the
    night before the show (110 predictions + 43 memes)
  - Nintendo Direct, Xbox Showcase, PlayStation State of Play, Summer Game
    Fest, Generic Showcase
- **Meme-o-meter** slider controls the meme/prediction mix (default 40% memes);
  the percentage grows and shakes as it nears 100%
- **Play mode**: tap to daub squares (stamp-ring marks, haptics on mobile),
  one-away highlighting, line detection, BINGO banner with pixel confetti
- **Edit mode**: rewrite any square, random-swap it, or upload an image onto
  it. Images are downscaled locally and stored in `localStorage` — nothing is
  uploaded anywhere
- **Custom squares**: a collapsible panel to add your own prediction/meme
  squares to a personal pool that persists on-device and mixes into generation
- **Sharing**: "Copy link" encodes the exact card in a `?card=` URL (text only —
  uploaded images travel via PNG export instead); opening the link loads it
- **PNG export**: renders the card, marks and images to a downloadable PNG
- **Persistence**: card state, marks, edits and custom pool survive a refresh
  via `localStorage`
- **Look**: Vice City sunset palette (deep purple, hot pink, orange) with a
  cream paper ballot and magenta stamp ink; flat colour, hard-edged buttons
- **Mobile**: responsive layout, safe-area padding, reduced-motion support, and
  per-square shrink-to-fit text sizing (binary-searched against the actual
  cell so long squares never clip)

## Project layout

```
src/
  components/        Toast, SiteHeader
  features/
    card/            state provider, card generation, line detection, share codes, storage, grid UI
    events/          event presets, square pools (data/pools/), event dropdown
    pool/            custom squares collapsible, pool browser
    share/           copy-link panel (with PNG export button)
    editor/          square editor dialog, image downscale
    export/          PNG export
  pages/             HomePage (layout only)
docs/pools-and-brief.md   square pools, sources and the original build brief
```

## Deploy

`.github/workflows/deploy.yml` runs lint, tests and the build on every push and
PR, and publishes `dist/` to GitHub Pages from `main`. One-time setup: repo
Settings → Pages → Source: "GitHub Actions".

## Editing the pools

Each event has `predictions` and `memes` arrays in `src/features/events/data/pools/<event>.ts`. Add a string and it joins the deal.

## Ideas / roadmap

- 3x3 quick mode and 7x7 marathon mode
- Multiplayer rooms with a shared host-called square feed
- Per-event pool updates before each show (confirmed appearances + rumours)
- Sound effects for daubs and bingo (mutable)
- Print stylesheet for paper cards

## Licence

Add your preferred licence — MIT is a sensible default for a project like this.
