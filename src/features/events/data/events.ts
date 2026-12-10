import type { EventInfo, EventKey } from "../../../types";
import { nintendoPool } from "./pools/nintendo";
import { playstationPool } from "./pools/playstation";
import { sgfPool } from "./pools/sgf";
import { tgaPool } from "./pools/tga";
import { xboxPool } from "./pools/xbox";

export const EVENT_KEYS: EventKey[] = [
  "tga",
  "nintendo",
  "xbox",
  "playstation",
  "sgf",
  "generic",
];

export const DEFAULT_EVENT: EventKey = "tga";

export const EVENTS: Record<EventKey, EventInfo> = {
  tga: {
    key: "tga",
    name: "The Game Awards 2026",
    short: "Game Awards",
    when: "Fri 11 Dec 2026 · AEDT",
    freeLabel: "FREE",
    freeSub: "The Dorito Pope presides.",
    pool: tgaPool,
  },
  nintendo: {
    key: "nintendo",
    name: "Nintendo Direct",
    short: "Nintendo Direct",
    when: "Any Direct, any year",
    freeLabel: "FREE",
    freeSub: "“Please understand.”",
    pool: nintendoPool,
  },
  xbox: {
    key: "xbox",
    name: "Xbox Showcase",
    short: "Xbox Showcase",
    when: "June showcase season",
    freeLabel: "FREE",
    freeSub: "Day one on Game Pass.",
    pool: xboxPool,
  },
  playstation: {
    key: "playstation",
    name: "PlayStation State of Play",
    short: "State of Play",
    when: "Whenever Sony feels like it",
    freeLabel: "FREE",
    freeSub: "Captured on PS5.",
    pool: playstationPool,
  },
  sgf: {
    key: "sgf",
    name: "Summer Game Fest",
    short: "Summer Game Fest",
    when: "June — Geoff again",
    freeLabel: "FREE",
    freeSub: "World premiere #31.",
    pool: sgfPool,
  },
  generic: {
    key: "generic",
    name: "Generic Showcase",
    short: "Generic Showcase",
    when: "Any stream with trailers",
    freeLabel: "FREE",
    freeSub: "The host says “huge”.",
    pool: { predictions: [], memes: [] },
  },
};
