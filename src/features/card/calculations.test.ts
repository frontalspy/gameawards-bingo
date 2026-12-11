import { EVENTS } from "../events";
import {
  FREE_INDEX,
  GRID_SIZE,
  generateCard,
  lineInfo,
  poolsFor,
  randomUnusedSquare,
} from "./calculations";

const base: Parameters<typeof generateCard>[0] = {
  event: "tga",
  memeRatio: 40,
  includeCustom: true,
  customs: [],
};

describe("generateCard", () => {
  it("deals 25 unique squares with the free space in the centre, only the free space marked", () => {
    const { squares, marked } = generateCard(base);
    expect(squares).toHaveLength(GRID_SIZE);
    expect(squares[FREE_INDEX]?.kind).toBe("free");
    const texts = squares.map((s) => s.text.toLowerCase());
    expect(new Set(texts).size).toBe(GRID_SIZE);
    expect(marked.filter(Boolean)).toHaveLength(1);
    expect(marked[FREE_INDEX]).toBe(true);
  });

  it("honours the meme ratio at both ends", () => {
    const memes = (ratio: number): number =>
      generateCard({ ...base, memeRatio: ratio }).squares.filter(
        (s) => s.kind === "meme"
      ).length;
    expect(memes(0)).toBe(0);
    expect(memes(100)).toBe(24);
  });

  it("fills a generic card from the filler pool alone", () => {
    const { squares } = generateCard({ ...base, event: "generic" });
    expect(squares.filter((s) => s.kind !== "free")).toHaveLength(24);
  });

  it("gives custom squares a head start and flags them", () => {
    const customs = [{ text: "My running joke", kind: "meme" as const }];
    const { squares } = generateCard({ ...base, customs });
    expect(squares.find((s) => s.text === "My running joke")?.custom).toBe(
      true
    );
    const off = generateCard({ ...base, customs, includeCustom: false });
    expect(off.squares.some((s) => s.text === "My running joke")).toBe(false);
  });
});

describe("pools", () => {
  it("de-duplicates case-insensitively and keeps generic out of the event's own list twice", () => {
    const pools = poolsFor(
      "tga",
      [{ text: "A REMAKE IS ANNOUNCED", kind: "prediction" }],
      true
    );
    const all = [...pools.predictions, ...pools.memes].map((e) =>
      e.text.toLowerCase()
    );
    expect(new Set(all).size).toBe(all.length);
  });

  it("swap candidate never repeats a square already on the card", () => {
    const { squares } = generateCard(base);
    const pick = randomUnusedSquare({ ...base, squares }, 0);
    expect(pick).not.toBeNull();
    const others = squares
      .filter((_, i) => i !== 0)
      .map((s) => s.text.toLowerCase());
    expect(others).not.toContain(pick?.text.toLowerCase());
  });

  it("every event has a pool, generic has none of its own", () => {
    expect(EVENTS.tga.pool.predictions.length).toBe(106);
    expect(EVENTS.generic.pool.predictions).toHaveLength(0);
  });
});

describe("lineInfo", () => {
  const marks = (...on: number[]): boolean[] =>
    Array.from({ length: GRID_SIZE }, (_, i) => on.includes(i));

  it("detects a completed row and its winning cells", () => {
    const info = lineInfo(marks(0, 1, 2, 3, 4));
    expect(info.done).toHaveLength(1);
    expect([...info.winning].sort()).toEqual([0, 1, 2, 3, 4]);
  });

  it("detects diagonals", () => {
    expect(lineInfo(marks(0, 6, 12, 18, 24)).done).toHaveLength(1);
    expect(lineInfo(marks(4, 8, 12, 16, 20)).done).toHaveLength(1);
  });

  it("flags the missing square of a one-away line", () => {
    const info = lineInfo(marks(0, 1, 2, 3));
    expect(info.hot.has(4)).toBe(true);
    expect(info.hotCount).toBeGreaterThanOrEqual(1);
    expect(info.done).toHaveLength(0);
  });
});
