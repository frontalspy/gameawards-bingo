import type { BingoState, CustomSquare, EventKey, Square } from "../../types";
import { DEFAULT_EVENT, EVENTS } from "../events";
import { FREE_INDEX, GRID_SIZE, initialMarks, MAX_TEXT } from "./calculations";

export const STORAGE_KEY = "showcase-bingo-v1";

const SQUARE_KINDS = ["prediction", "meme", "free"];

function asSquare(value: unknown): Square | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (
    typeof v.text !== "string" ||
    typeof v.kind !== "string" ||
    !SQUARE_KINDS.includes(v.kind)
  )
    return null;
  const img =
    typeof v.img === "string" && v.img.startsWith("data:image/") ? v.img : null;
  return {
    text: v.text.slice(0, MAX_TEXT),
    kind: v.kind as Square["kind"],
    img,
    ...(v.custom === true ? { custom: true } : {}),
  };
}

function asCustom(value: unknown): CustomSquare | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.text !== "string" || !v.text.trim()) return null;
  return {
    text: v.text.slice(0, MAX_TEXT),
    kind: v.kind === "meme" ? "meme" : "prediction",
  };
}

/** Validates untrusted stored JSON; returns null when it is unusable. */
export function parseState(raw: string | null): BingoState | null {
  if (!raw) return null;
  try {
    const d: unknown = JSON.parse(raw);
    if (typeof d !== "object" || d === null) return null;
    const r = d as Record<string, unknown>;
    if (!Array.isArray(r.squares) || r.squares.length !== GRID_SIZE)
      return null;
    const squares = r.squares.map(asSquare);
    if (squares.some((s) => s === null)) return null;
    const customs = (Array.isArray(r.customs) ? r.customs : [])
      .map(asCustom)
      .filter((c): c is CustomSquare => c !== null);
    const marked =
      Array.isArray(r.marked) && r.marked.length === GRID_SIZE
        ? r.marked.map(Boolean)
        : initialMarks();
    marked[FREE_INDEX] = true;
    const customTexts = new Set(customs.map((c) => c.text));
    return {
      event:
        typeof r.event === "string" && r.event in EVENTS
          ? (r.event as EventKey)
          : DEFAULT_EVENT,
      memeRatio:
        typeof r.memeRatio === "number"
          ? Math.min(100, Math.max(0, r.memeRatio))
          : 40,
      includeCustom: r.includeCustom !== false,
      squares: (squares as Square[]).map((s) =>
        s.kind !== "free" && customTexts.has(s.text)
          ? { ...s, custom: true }
          : s
      ),
      marked,
      customs,
      bingoShownFor: typeof r.bingoShownFor === "number" ? r.bingoShownFor : 0,
      bingoDismissedFor:
        typeof r.bingoDismissedFor === "number" ? r.bingoDismissedFor : 0,
    };
  } catch {
    return null;
  }
}

export function loadState(): BingoState | null {
  try {
    return parseState(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function saveState(state: BingoState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full (uploaded images): the card keeps working for this session.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored, or storage unavailable.
  }
}
