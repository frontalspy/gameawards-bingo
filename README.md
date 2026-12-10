# Showcase Bingo

A bingo card generator for gaming showcase events — The Game Awards, Nintendo
Directs, Xbox showcases, PlayStation State of Play, Summer Game Fest, and a
generic mode. Cards auto-generate from a mix of normal predictions and memes;
mark squares as they happen during the show and race to a line.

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

- **Six event presets**, each re-theming the page (accent colour, FREE-space
  icon) and dealing from its own square pool:
  - The Game Awards 2026 (gold) — pool built on the 85 square texts from
    gamedle.wtf's GOTY 2026 bingo, plus confirmed-appearance and rumour
    squares added the night before the show (110 predictions + 43 memes)
  - Nintendo Direct (red), Xbox Showcase (green), PlayStation State of Play
    (blue), Summer Game Fest (orange), Generic Showcase (cyan)
- **Meme-o-meter** slider controls the meme/prediction mix (default 40% memes)
- **Play mode**: tap to daub squares (stamp-ring marks, haptics on mobile),
  one-away highlighting, line detection, BINGO banner with pixel confetti
- **Edit mode**: rewrite any square, random-swap it, or upload an image onto
  it. Images are read locally via FileReader and stored in `localStorage` —
  nothing is uploaded anywhere
- **Custom squares**: add your own prediction/meme squares to a personal pool
  that persists on-device and mixes into generation
- **Sharing**: copyable card code encodes the exact card (text only — uploaded
  images travel via PNG export instead)
- **PNG export**: renders the card, marks and images to a downloadable PNG
- **Persistence**: card state, marks, edits and custom pool survive a refresh
  via `localStorage`
- **Mobile**: card-first layout, sticky frosted event bar, bottom-sheet square
  editor, iOS-style slider, safe-area padding, reduced-motion support, and
  per-square shrink-to-fit text sizing (binary-searched against the actual
  cell so long squares never clip)

## Project layout

```
src/
  components/        Toast, SiteHeader
  features/
    card/            state provider, card generation, line detection, share codes, storage, grid UI
    events/          event presets, square pools (data/pools/), channel picker
    pool/            custom squares panel, pool browser
    share/           copy / load card codes and links
    editor/          square editor dialog, image downscale
    export/          PNG export
  pages/             HomePage (layout only)
docs/pools-and-brief.md   square pools, sources and the original build brief
```

## Editing the pools

Each event has `predictions` and `memes` arrays in `src/features/events/data/pools/<event>.ts`. Add a string and it joins the deal.

## Ideas / roadmap

- 3x3 quick mode and 7x7 marathon mode
- Multiplayer rooms with a shared host-called square feed
- Per-event pool updates before each show (confirmed appearances + rumours)
- Sound effects for daubs and bingo (mutable)
- Print stylesheet for paper cards
- Split `index.html` into modules (pools / state / render / fit) or port to
  React + Vite + TypeScript if it grows

## Licence

Add your preferred licence — MIT is a sensible default for a project like this.
