import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SharePanel } from "./SharePanel";

const toast = vi.fn();
vi.mock("../../../components/Toast", () => ({ useToast: () => toast }));
vi.mock("../../export", () => ({
  ExportButton: () => <button type="button">Export PNG</button>,
}));
vi.mock("../../card/BingoContext", () => ({
  useBingo: () => ({
    state: {
      event: "tga",
      squares: Array.from({ length: 25 }, (_, i) => ({
        text: `Square ${i}`,
        kind: "prediction",
        img: null,
      })),
    },
  }),
}));

describe("SharePanel", () => {
  it("copies a ?card= link to the clipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });
    render(<SharePanel />);
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("?card="));
    expect(toast).toHaveBeenCalledWith(expect.stringMatching(/Link copied/));
  });

  it("says so when the clipboard is blocked", async () => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("no")) },
      configurable: true,
    });
    render(<SharePanel />);
    await userEvent.click(screen.getByRole("button", { name: "Copy link" }));
    expect(toast).toHaveBeenLastCalledWith(
      expect.stringMatching(/Copy failed/)
    );
  });
});
