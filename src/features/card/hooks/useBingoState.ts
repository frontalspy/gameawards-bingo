import { useEffect, useState } from "react";
import type {
  BingoState,
  CustomSquare,
  EventKey,
  LineInfo,
  PoolKind,
  SharePayload,
} from "../../../types";
import { DEFAULT_EVENT } from "../../events";
import {
  FREE_INDEX,
  generateCard,
  initialMarks,
  lineInfo,
  type PoolEntry,
  randomUnusedSquare,
} from "../calculations";
import { decodeCard, payloadToCard } from "../share";
import { clearState, loadState, saveState } from "../storage";

export interface SquareEdit {
  text: string;
  img: string | null;
  kind?: PoolKind;
  custom?: boolean;
}

export interface BingoApi {
  state: BingoState;
  lines: LineInfo;
  markedCount: number;
  /** Edit mode is session-only UI state, not persisted. */
  editing: boolean;
  /** True when the page opened from a `?card=` link. */
  openedFromLink: boolean;
  setEditing: (editing: boolean) => void;
  selectEvent: (event: EventKey) => void;
  newCard: () => void;
  toggleMark: (index: number) => void;
  clearMarks: () => void;
  setMemeRatio: (ratio: number) => void;
  setIncludeCustom: (include: boolean) => void;
  saveSquare: (index: number, edit: SquareEdit) => void;
  /** A random pool entry not already on the card, for the editor's swap button. */
  swapCandidate: (index: number) => PoolEntry | null;
  addCustom: (text: string, kind: PoolKind) => "added" | "duplicate";
  removeCustom: (index: number) => void;
  resetAll: () => void;
  markCelebrated: (lineCount: number) => void;
  dismissBanner: () => void;
}

const DEFAULTS = {
  event: DEFAULT_EVENT,
  memeRatio: 40,
  includeCustom: true,
  customs: [],
} satisfies Pick<
  BingoState,
  "event" | "memeRatio" | "includeCustom" | "customs"
>;

function freshState(): BingoState {
  return { ...DEFAULTS, ...generateCard(DEFAULTS) };
}

function readLinkedCard(): SharePayload | null {
  const code = new URLSearchParams(window.location.search).get("card");
  return code ? decodeCard(`SB1.${code}`) : null;
}

interface Initial {
  state: BingoState;
  fromLink: boolean;
}

function initialState(): Initial {
  const stored = loadState() ?? freshState();
  const linked = readLinkedCard();
  return linked
    ? { state: { ...stored, ...payloadToCard(linked) }, fromLink: true }
    : { state: stored, fromLink: false };
}

export function useBingoState(): BingoApi {
  const [initial] = useState(initialState);
  const [state, setState] = useState<BingoState>(initial.state);
  const [editing, setEditing] = useState(false);

  useEffect(() => saveState(state), [state]);

  const patch = (changes: Partial<BingoState>): void =>
    setState((s) => ({ ...s, ...changes }));
  const deal = (base: BingoState): void =>
    setState({ ...base, ...generateCard(base) });

  const lines = lineInfo(state.marked);

  return {
    state,
    lines,
    markedCount: state.marked.filter(Boolean).length,
    editing,
    openedFromLink: initial.fromLink,
    setEditing,
    selectEvent: (event) => deal({ ...state, event }),
    newCard: () => deal(state),
    toggleMark: (index) => {
      if (index === FREE_INDEX) return;
      setState((s) => ({
        ...s,
        marked: s.marked.map((m, i) => (i === index ? !m : m)),
      }));
    },
    clearMarks: () =>
      patch({ marked: initialMarks(), bingoShownFor: 0, bingoDismissedFor: 0 }),
    setMemeRatio: (memeRatio) => patch({ memeRatio }),
    setIncludeCustom: (includeCustom) => patch({ includeCustom }),
    saveSquare: (index, edit) =>
      patch({
        squares: state.squares.map((sq, i) =>
          i === index
            ? {
                ...sq,
                text: edit.text,
                img: edit.img,
                kind: edit.kind ?? sq.kind,
                custom: edit.custom ?? sq.custom,
              }
            : sq
        ),
      }),
    swapCandidate: (index) => randomUnusedSquare(state, index),
    addCustom: (text, kind) => {
      if (
        state.customs.some((c) => c.text.toLowerCase() === text.toLowerCase())
      )
        return "duplicate";
      patch({
        customs: [...state.customs, { text, kind } satisfies CustomSquare],
      });
      return "added";
    },
    removeCustom: (index) =>
      patch({ customs: state.customs.filter((_, i) => i !== index) }),
    resetAll: () => {
      clearState();
      deal({ ...state, ...DEFAULTS });
    },
    markCelebrated: (lineCount) => patch({ bingoShownFor: lineCount }),
    dismissBanner: () => patch({ bingoDismissedFor: lines.done.length }),
  };
}
