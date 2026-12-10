import type {
  BingoState,
  CustomSquare,
  EventKey,
  LineInfo,
  PoolKind,
  Square,
} from "../../types";
import { EVENTS, genericPool } from "../events";

export const GRID_SIZE = 25;
export const FREE_INDEX = 12;
export const MAX_TEXT = 110;

export const LINES: number[][] = [
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

export type Rng = () => number;

export interface PoolEntry {
  text: string;
  kind: PoolKind;
  custom: boolean;
}

interface DealPools {
  predictions: PoolEntry[];
  memes: PoolEntry[];
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

/** Event pool + generic filler (+ the player's own squares), de-duplicated case-insensitively. */
export function poolsFor(
  event: EventKey,
  customs: readonly CustomSquare[],
  includeCustom: boolean
): DealPools {
  const seen = new Set<string>();
  const out: DealPools = { predictions: [], memes: [] };
  const add = (
    texts: readonly string[],
    kind: PoolKind,
    custom: boolean
  ): void => {
    for (const text of texts) {
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      (kind === "meme" ? out.memes : out.predictions).push({
        text,
        kind,
        custom,
      });
    }
  };
  if (event !== "generic") {
    add(EVENTS[event].pool.predictions, "prediction", false);
    add(EVENTS[event].pool.memes, "meme", false);
  }
  add(genericPool.predictions, "prediction", false);
  add(genericPool.memes, "meme", false);
  if (includeCustom) {
    for (const c of customs) add([c.text], c.kind, true);
  }
  return out;
}

const FALLBACK_SQUARE: Square = {
  text: "Surprise square",
  kind: "prediction",
  img: null,
};

export function freeSquare(): Square {
  return { text: "__FREE__", kind: "free", img: null };
}

export function initialMarks(): boolean[] {
  return Array.from({ length: GRID_SIZE }, (_, i) => i === FREE_INDEX);
}

type Dealt = Pick<
  BingoState,
  "squares" | "marked" | "bingoShownFor" | "bingoDismissedFor"
>;

/** Deals 24 squares around the free space, honouring the meme ratio. */
export function generateCard(
  input: Pick<BingoState, "event" | "memeRatio" | "includeCustom" | "customs">,
  rng: Rng = Math.random
): Dealt {
  const { event, memeRatio, includeCustom, customs } = input;
  const pools = poolsFor(event, customs, includeCustom);
  let wantMemes = Math.round((24 * memeRatio) / 100);
  const picked: Square[] = [];
  const seen = new Set<string>();
  const take = (text: string, kind: PoolKind, custom = false): boolean => {
    const key = text.toLowerCase();
    if (seen.has(key) || picked.length >= 24) return false;
    seen.add(key);
    picked.push({ text, kind, img: null, ...(custom ? { custom } : {}) });
    return true;
  };

  // Custom squares get a head start so they actually show up.
  if (includeCustom) {
    for (const c of shuffle(customs, rng).slice(0, 6)) {
      if (take(c.text, c.kind, true) && c.kind === "meme")
        wantMemes = Math.max(0, wantMemes - 1);
    }
  }
  const memePool = shuffle(pools.memes, rng);
  const predPool = shuffle(pools.predictions, rng);
  let memesTaken = 0;
  for (const m of memePool) {
    if (memesTaken >= wantMemes) break;
    if (take(m.text, "meme")) memesTaken++;
  }
  for (const p of predPool) take(p.text, "prediction");
  for (const m of memePool) take(m.text, "meme");

  const dealt = shuffle(picked, rng);
  const squares = Array.from({ length: GRID_SIZE }, (_, i) =>
    i === FREE_INDEX
      ? freeSquare()
      : (dealt[i < FREE_INDEX ? i : i - 1] ?? FALLBACK_SQUARE)
  );
  return {
    squares,
    marked: initialMarks(),
    bingoShownFor: 0,
    bingoDismissedFor: 0,
  };
}

/** A pool entry not already on the card (ignoring the square being replaced). */
export function randomUnusedSquare(
  state: Pick<BingoState, "event" | "customs" | "includeCustom" | "squares">,
  excludeIdx: number,
  rng: Rng = Math.random
): PoolEntry | null {
  const pools = poolsFor(state.event, state.customs, state.includeCustom);
  const used = new Set(
    state.squares
      .filter((_, i) => i !== excludeIdx)
      .map((s) => s.text.toLowerCase())
  );
  return (
    shuffle([...pools.predictions, ...pools.memes], rng).find(
      (e) => !used.has(e.text.toLowerCase())
    ) ?? null
  );
}

export function lineInfo(marked: readonly boolean[]): LineInfo {
  const done: number[][] = [];
  const hot = new Set<number>();
  const winning = new Set<number>();
  let hotCount = 0;
  for (const line of LINES) {
    const count = line.filter((i) => marked[i]).length;
    if (count === 5) {
      done.push(line);
      for (const i of line) winning.add(i);
    } else if (count === 4) {
      hotCount++;
      for (const i of line) if (!marked[i]) hot.add(i);
    }
  }
  return { done, hot, hotCount, winning };
}
