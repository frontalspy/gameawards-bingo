import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ToastProvider } from "../../components/Toast";
import { EditorDialog } from "./EditorDialog";

const saveSquare = vi.fn();

vi.mock("../card/BingoContext", () => ({
  useBingo: () => ({
    state: { squares: [{ text: "Original", kind: "prediction", img: null }] },
    saveSquare,
    swapCandidate: () => null,
  }),
}));

beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement
  ) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

function setup(): { onClose: () => void } {
  const onClose = vi.fn();
  saveSquare.mockClear();
  render(
    <ToastProvider>
      <EditorDialog squareIndex={0} onClose={onClose} />
    </ToastProvider>
  );
  return { onClose };
}

describe("EditorDialog", () => {
  it("saves the edited text", async () => {
    const { onClose } = setup();
    const box = screen.getByLabelText("Square text");
    await userEvent.clear(box);
    await userEvent.type(box, "New text");
    await userEvent.click(screen.getByRole("button", { name: "Save square" }));
    expect(saveSquare).toHaveBeenCalledWith(
      0,
      expect.objectContaining({ text: "New text", img: null })
    );
    expect(onClose).toHaveBeenCalled();
  });

  it("does not save on cancel", async () => {
    const { onClose } = setup();
    fireEvent.change(screen.getByLabelText("Square text"), {
      target: { value: "Changed" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(saveSquare).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });
});
