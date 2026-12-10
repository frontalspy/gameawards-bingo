import type { BingoState, EventKey, SharePayload, Square } from "../../types";
import { EVENTS, genericPool } from "../events";
import {
  FREE_INDEX,
  freeSquare,
  GRID_SIZE,
  initialMarks,
  MAX_TEXT,
} from "./calculations";

const PREFIX = "SB1.";

function toBase64Url(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text))
    binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function fromBase64Url(b64: string): string {
  const binary = atob(b64.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(
    Uint8Array.from(binary, (c) => c.charCodeAt(0))
  );
}

/** Stable lookup list: a pool square is shared as its index here instead of its text. */
function lookupList(event: EventKey): string[] {
  const { pool } = EVENTS[event];
  return [
    ...pool.predictions,
    ...pool.memes,
    ...genericPool.predictions,
    ...genericPool.memes,
  ];
}

// shortcut: indexes shift if a pool is reordered or edited, so old links then show the wrong text; use ids if links must outlive pool edits.
export function encodeCard(
  state: Pick<BingoState, "event" | "squares">
): string {
  const list = lookupList(state.event);
  const wire = {
    v: 2,
    e: state.event,
    s: state.squares.map((sq) => {
      if (sq.kind === "free") return "";
      const i = list.indexOf(sq.text);
      return i < 0 ? sq.text : i;
    }),
    // meme flags as a bitmask
    k: state.squares.reduce(
      (m, sq, i) => (sq.kind === "meme" ? m + 2 ** i : m),
      0
    ),
  };
  return PREFIX + toBase64Url(JSON.stringify(wire));
}

interface WirePayload {
  e: EventKey;
  s: (string | number)[];
  k?: number | (0 | 1)[];
}

function isPayload(value: unknown): value is WirePayload {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Partial<WirePayload>;
  return (
    typeof p.e === "string" &&
    p.e in EVENTS &&
    Array.isArray(p.s) &&
    p.s.length === GRID_SIZE &&
    p.s.every((t) => typeof t === "string" || Number.isInteger(t))
  );
}

/** Resolves pool indexes to text and the bitmask (or legacy v1 array) to flags. */
function expand(p: WirePayload): SharePayload | null {
  const list = lookupList(p.e);
  const s = p.s.map((t) => (typeof t === "number" ? list[t] : t));
  if (s.some((t) => t === undefined)) return null;
  const k = Array.isArray(p.k)
    ? p.k
    : s.map((_, i) => (Math.floor(Number(p.k ?? 0) / 2 ** i) % 2 ? 1 : 0));
  return { v: 1, e: p.e, s: s as string[], k: k as (0 | 1)[] };
}

/** Accepts a bare code, a pasted message containing one, or a link with `?card=`. */
export function decodeCard(input: string): SharePayload | null {
  const text = input.trim();
  const direct = text.match(/SB1\.([A-Za-z0-9\-_]+)/);
  if (!direct) {
    const query = text.match(/[?&]card=([A-Za-z0-9\-_%.]+)/);
    return query?.[1]
      ? decodeCard(PREFIX + decodeURIComponent(query[1]))
      : null;
  }
  try {
    const payload: unknown = JSON.parse(fromBase64Url(direct[1] as string));
    return isPayload(payload) ? expand(payload) : null;
  } catch {
    return null;
  }
}

export function payloadToCard(
  payload: SharePayload
): Pick<
  BingoState,
  "event" | "squares" | "marked" | "bingoShownFor" | "bingoDismissedFor"
> {
  const squares: Square[] = payload.s.map((t, i) =>
    i === FREE_INDEX
      ? freeSquare()
      : {
          text: (t || "Surprise square").slice(0, MAX_TEXT),
          kind: payload.k?.[i] ? "meme" : "prediction",
          img: null,
        }
  );
  return {
    event: payload.e as EventKey,
    squares,
    marked: initialMarks(),
    bingoShownFor: 0,
    bingoDismissedFor: 0,
  };
}
