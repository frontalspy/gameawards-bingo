import type { BingoState, EventKey, SharePayload, Square } from "../../types";
import { EVENTS } from "../events";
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

export function encodeCard(
  state: Pick<BingoState, "event" | "squares">
): string {
  const payload: SharePayload = {
    v: 1,
    e: state.event,
    s: state.squares.map((sq) => (sq.kind === "free" ? "" : sq.text)),
    k: state.squares.map((sq) => (sq.kind === "meme" ? 1 : 0)),
  };
  return PREFIX + toBase64Url(JSON.stringify(payload));
}

function isPayload(value: unknown): value is SharePayload {
  if (typeof value !== "object" || value === null) return false;
  const p = value as Partial<SharePayload>;
  return (
    typeof p.e === "string" &&
    p.e in EVENTS &&
    Array.isArray(p.s) &&
    p.s.length === GRID_SIZE &&
    p.s.every((t) => typeof t === "string")
  );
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
    return isPayload(payload) ? payload : null;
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
