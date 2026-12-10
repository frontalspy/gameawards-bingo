import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useToast } from "../../components/Toast";
import type { PoolKind } from "../../types";
import { useBingo } from "../card/BingoContext";
import { MAX_TEXT } from "../card/calculations";
import "./editor.css";
import { resizeImageToDataUrl } from "./resizeImage";

interface EditorDialogProps {
  squareIndex: number | null;
  onClose: () => void;
}

interface EditorFormProps {
  squareIndex: number;
  onClose: () => void;
}

function EditorForm({
  squareIndex,
  onClose,
}: EditorFormProps): React.JSX.Element {
  const { state, saveSquare, swapCandidate } = useBingo();
  const toast = useToast();
  const square = state.squares[squareIndex];
  const [text, setText] = useState(square?.text ?? "");
  const [img, setImg] = useState<string | null>(square?.img ?? null);
  const [swap, setSwap] = useState<{ kind: PoolKind; custom: boolean } | null>(
    null
  );
  const [fileKey, setFileKey] = useState(0);

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) {
      toast("A square needs some text");
      return;
    }
    saveSquare(squareIndex, {
      text: trimmed,
      img,
      kind: swap?.kind,
      custom: swap?.custom,
    });
    onClose();
    toast("Square updated");
  };

  const onSwap = (): void => {
    const pick = swapCandidate(squareIndex);
    if (!pick) {
      toast("Pool's exhausted for this card");
      return;
    }
    setText(pick.text);
    setSwap({ kind: pick.kind, custom: pick.custom });
    toast("Swapped - hit Save to keep it");
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImg(await resizeImageToDataUrl(file));
      toast("Image attached - hit Save");
    } catch {
      toast("Couldn't use that image");
    }
  };

  const removeImage = (): void => {
    setImg(null);
    setFileKey((k) => k + 1);
  };

  return (
    <form onSubmit={onSubmit}>
      <h2 id="editor-title">Edit square</h2>
      <label htmlFor="editor-text">Square text</label>
      <textarea
        id="editor-text"
        value={text}
        maxLength={MAX_TEXT}
        onChange={(e) => setText(e.target.value)}
      />
      <label htmlFor="editor-file">Image (optional)</label>
      <input
        key={fileKey}
        id="editor-file"
        type="file"
        accept="image/*"
        onChange={onFile}
      />
      <div className="editor-preview">
        {img ? (
          <img src={img} alt="Preview for this square" />
        ) : (
          <p className="empty-note">No image</p>
        )}
      </div>
      <div className="btnrow">
        <button type="submit" className="btn primary">
          Save square
        </button>
        <button type="button" className="btn" onClick={onSwap}>
          Random swap
        </button>
        <button
          type="button"
          className="btn ghost"
          onClick={removeImage}
          disabled={!img}
        >
          Remove image
        </button>
        <button type="button" className="btn ghost" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function EditorDialog({
  squareIndex,
  onClose,
}: EditorDialogProps): React.JSX.Element {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (squareIndex !== null && !dialog.open) dialog.showModal();
    if (squareIndex === null && dialog.open) dialog.close();
  }, [squareIndex]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop click is a pointer shortcut; Escape and Cancel cover the keyboard
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="editor-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {squareIndex !== null && (
        <EditorForm
          key={squareIndex}
          squareIndex={squareIndex}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}
