import { generateCard } from "./calculations";
import { loadState, parseState, STORAGE_KEY, saveState } from "./storage";

const state = {
  ...generateCard({
    event: "sgf",
    memeRatio: 60,
    includeCustom: true,
    customs: [],
  }),
  event: "sgf" as const,
  memeRatio: 60,
  includeCustom: true,
  customs: [{ text: "Mine", kind: "meme" as const }],
};

describe("storage", () => {
  beforeEach(() => localStorage.clear());

  it("round-trips a saved state", () => {
    saveState(state);
    expect(loadState()).toEqual(state);
  });

  it("returns null for corrupt or wrongly shaped data", () => {
    expect(parseState("{not json")).toBeNull();
    expect(parseState(JSON.stringify({ squares: [] }))).toBeNull();
    expect(
      parseState(
        JSON.stringify({ ...state, squares: state.squares.map(() => 42) })
      )
    ).toBeNull();
    localStorage.setItem(STORAGE_KEY, "null");
    expect(loadState()).toBeNull();
  });

  it("repairs soft problems: unknown event, free space unmarked, non-image img", () => {
    const squares = state.squares.map((s, i) =>
      i === 0 ? { ...s, img: "javascript:alert(1)" } : s
    );
    const parsed = parseState(
      JSON.stringify({
        ...state,
        event: "???",
        marked: state.marked.map(() => false),
        squares,
      })
    );
    expect(parsed?.event).toBe("tga");
    expect(parsed?.marked[12]).toBe(true);
    expect(parsed?.squares[0]?.img).toBeNull();
  });
});
