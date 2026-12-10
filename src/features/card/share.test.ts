import { FREE_INDEX, generateCard } from "./calculations";
import { decodeCard, encodeCard, payloadToCard } from "./share";

const dealt = generateCard({
  event: "xbox",
  memeRatio: 40,
  includeCustom: false,
  customs: [],
});

describe("share codes", () => {
  it("round-trips text, kinds and the event, including non-ASCII", () => {
    const squares = dealt.squares.map((s, i) =>
      i === 0
        ? { ...s, text: "Café “quoted” — dash", kind: "meme" as const }
        : s
    );
    const payload = decodeCard(encodeCard({ event: "xbox", squares }));
    expect(payload?.e).toBe("xbox");
    const card = payloadToCard(payload as NonNullable<typeof payload>);
    expect(card.squares[0]).toMatchObject({
      text: "Café “quoted” — dash",
      kind: "meme",
      img: null,
    });
    expect(card.squares[FREE_INDEX]?.kind).toBe("free");
    expect(card.marked.filter(Boolean)).toHaveLength(1);
  });

  it("keeps pool cards short and still decodes legacy v1 codes", () => {
    const code = encodeCard({ event: "xbox", squares: dealt.squares });
    expect(code.length).toBeLessThan(250);
    const back = decodeCard(code);
    expect(back?.s.map((t, i) => (i === FREE_INDEX ? "" : t))).toEqual(
      dealt.squares.map((s) => (s.kind === "free" ? "" : s.text))
    );
    const legacy = `SB1.${btoa(
      JSON.stringify({
        v: 1,
        e: "xbox",
        s: Array(25).fill("hi"),
        k: Array(25).fill(1),
      })
    )}`;
    expect(decodeCard(legacy)?.k[3]).toBe(1);
  });

  it("finds a code inside a pasted message or a ?card= link", () => {
    const code = encodeCard({ event: "xbox", squares: dealt.squares });
    expect(decodeCard(`here you go: ${code} enjoy`)).not.toBeNull();
    expect(
      decodeCard(`https://example.com/?card=${code.slice(4)}`)
    ).not.toBeNull();
  });

  it("rejects junk, wrong sizes and unknown events", () => {
    expect(decodeCard("hello")).toBeNull();
    expect(decodeCard("SB1.!!!")).toBeNull();
    const bad = btoa(JSON.stringify({ v: 1, e: "nope", s: [], k: [] }));
    expect(decodeCard(`SB1.${bad}`)).toBeNull();
  });
});
