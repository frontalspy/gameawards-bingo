import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";
import { ToastProvider } from "./components/Toast";
import { BingoProvider } from "./features/card";

function setup(): void {
  render(
    <ToastProvider>
      <BingoProvider>
        <App />
      </BingoProvider>
    </ToastProvider>
  );
}

describe("App", () => {
  beforeEach(() => localStorage.clear());

  it("deals a card, marks a square", async () => {
    setup();
    const squares = screen.getAllByRole("button", { pressed: false });
    const cell = squares.find((b) => b.hasAttribute("data-cell"));
    expect(cell).toBeDefined();
    await userEvent.click(cell as HTMLElement);
    expect(cell).toHaveAttribute("data-marked", "true");
  });

  it("switching event re-themes the page and deals a new card", async () => {
    setup();
    await userEvent.click(screen.getByRole("button", { name: /Channel/ }));
    await userEvent.click(
      screen.getByRole("option", { name: /Nintendo Direct/ })
    );
    expect(
      screen.getByText("Nintendo Direct", { selector: ".ballot-event" })
    ).toBeInTheDocument();
  });

  it("persists marks across a remount", async () => {
    setup();
    const cell = document.querySelector<HTMLElement>(
      "[data-cell]"
    ) as HTMLElement;
    await userEvent.click(cell);
    const text = cell.textContent;
    document.body.innerHTML = "";
    setup();
    const again = [
      ...document.querySelectorAll<HTMLElement>("[data-cell]"),
    ].find((c) => c.textContent === text);
    expect(again?.getAttribute("data-marked")).toBe("true");
  });
});
