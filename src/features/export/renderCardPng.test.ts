import { describe, expect, it } from "vitest";
import { wrapText } from "./renderCardPng";

const measure = (s: string): number => s.length * 10;

describe("wrapText", () => {
  it("wraps on word boundaries", () => {
    expect(wrapText(measure, "aaa bbb ccc", 70)).toEqual(["aaa bbb", "ccc"]);
  });

  it("keeps an over-long word on its own line", () => {
    expect(wrapText(measure, "a verylongword b", 50)).toEqual([
      "a",
      "verylongword",
      "b",
    ]);
  });

  it("returns a single line when it fits", () => {
    expect(wrapText(measure, "hello world", 500)).toEqual(["hello world"]);
  });
});
