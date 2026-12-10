export type EventKey =
  | "tga"
  | "nintendo"
  | "xbox"
  | "playstation"
  | "sgf"
  | "generic";

export type PoolKind = "prediction" | "meme";
export type SquareKind = PoolKind | "free";

export interface Pool {
  predictions: string[];
  memes: string[];
}

export interface EventInfo {
  key: EventKey;
  name: string;
  short: string;
  when: string;
  freeLabel: string;
  freeSub: string;
  pool: Pool;
}

export interface Square {
  text: string;
  kind: SquareKind;
  /** Downscaled JPEG data URL; never travels in share codes. */
  img: string | null;
  custom?: boolean;
}

export interface CustomSquare {
  text: string;
  kind: PoolKind;
}

/** Everything that survives a refresh. */
export interface BingoState {
  event: EventKey;
  memeRatio: number;
  includeCustom: boolean;
  squares: Square[];
  marked: boolean[];
  customs: CustomSquare[];
  /** Line count already celebrated with confetti. */
  bingoShownFor: number;
  /** Line count whose banner the player dismissed. */
  bingoDismissedFor: number;
}

export interface LineInfo {
  done: number[][];
  /** Indices that would complete a line if marked. */
  hot: ReadonlySet<number>;
  hotCount: number;
  /** Indices on a completed line. */
  winning: ReadonlySet<number>;
}

/** Compact card sent through share codes: text and kind only, never images. */
export interface SharePayload {
  v: 1;
  e: EventKey;
  s: string[];
  k: (0 | 1)[];
}
