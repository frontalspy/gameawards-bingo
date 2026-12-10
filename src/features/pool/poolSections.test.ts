import { describe, expect, it } from "vitest";
import { EVENTS } from "../events";
import { buildPoolSections } from "./poolSections";

const square = (text: string) => ({
  text,
  kind: "prediction" as const,
  img: null,
});

describe("buildPoolSections", () => {
  it("skips event sections for generic and adds customs", () => {
    const titles = buildPoolSections(
      "generic",
      [{ text: "Mine", kind: "meme" }],
      []
    ).map((s) => s.title);
    expect(titles).toEqual([
      "Every-showcase - predictions",
      "Every-showcase - memes",
      "Your squares",
    ]);
  });

  it("sorts entries and marks squares on the card case-insensitively", () => {
    const [first] = buildPoolSections(
      "tga",
      [],
      [square(EVENTS.tga.pool.predictions[0]?.toUpperCase() ?? "")]
    );
    const texts = first?.entries.map((e) => e.text) ?? [];
    expect(texts).toEqual([...texts].sort());
    expect(first?.entries.filter((e) => e.onCard)).toHaveLength(1);
  });
});
