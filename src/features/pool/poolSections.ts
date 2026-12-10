import type { CustomSquare, EventKey, Square } from "../../types";
import { EVENTS, genericPool } from "../events";

export interface PoolSection {
  title: string;
  /** Sorted, display-ready entries. */
  entries: { text: string; onCard: boolean }[];
}

export function buildPoolSections(
  event: EventKey,
  customs: readonly CustomSquare[],
  squares: readonly Square[]
): PoolSection[] {
  const onCard = new Set(squares.map((s) => s.text.toLowerCase()));
  const section = (title: string, texts: readonly string[]): PoolSection => ({
    title,
    entries: [...texts]
      .sort()
      .map((text) => ({ text, onCard: onCard.has(text.toLowerCase()) })),
  });
  const sections: PoolSection[] = [];
  if (event !== "generic") {
    const { short, pool } = EVENTS[event];
    sections.push(
      section(`${short} - predictions`, pool.predictions),
      section(`${short} - memes`, pool.memes)
    );
  }
  sections.push(
    section("Every-showcase - predictions", genericPool.predictions),
    section("Every-showcase - memes", genericPool.memes),
    section(
      "Your squares",
      customs.map((c) => c.text)
    )
  );
  return sections.filter((s) => s.entries.length > 0);
}
