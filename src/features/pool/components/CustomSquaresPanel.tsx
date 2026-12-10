import { type FormEvent, useState } from "react";
import { useToast } from "../../../components/Toast";
import type { PoolKind } from "../../../types";
import { useBingo } from "../../card/BingoContext";
import { MAX_TEXT } from "../../card/calculations";
import "../pool.css";

export function CustomSquaresPanel(): React.JSX.Element {
  const { state, addCustom, removeCustom, setIncludeCustom } = useBingo();
  const toast = useToast();
  const [text, setText] = useState("");
  const [kind, setKind] = useState<PoolKind>("prediction");

  const onSubmit = (e: FormEvent): void => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    if (addCustom(trimmed, kind) === "duplicate") {
      toast("That one's already in your pool");
      return;
    }
    setText("");
    toast("Added to your pool");
  };

  return (
    <details className="pool custom-pool">
      <summary>
        Add your own squares
        {state.customs.length ? (
          <span className="count"> ({state.customs.length})</span>
        ) : null}
      </summary>
      <div className="pool-body">
        <p className="desc">
          Got a running joke with your watch party? Add it here and it can turn
          up on generated cards.
        </p>
        <form className="add-row" onSubmit={onSubmit}>
          <label htmlFor="custom-text">Your square text</label>
          <input
            id="custom-text"
            type="text"
            maxLength={MAX_TEXT}
            required
            value={text}
            placeholder="e.g. Geoff says 'world premiere' 40 times"
            onChange={(e) => setText(e.target.value)}
          />
          <select
            aria-label="Square type"
            value={kind}
            onChange={(e) => setKind(e.target.value as PoolKind)}
          >
            <option value="prediction">Prediction</option>
            <option value="meme">Meme</option>
          </select>
          <button className="btn primary" type="submit">
            + Add
          </button>
        </form>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={state.includeCustom}
            onChange={(e) => setIncludeCustom(e.target.checked)}
          />
          Include my squares when generating
        </label>
        {state.customs.length === 0 ? (
          <p className="empty-note">
            No custom squares yet. Yours are saved on this device and mixed in
            with the built-in pool.
          </p>
        ) : (
          <ul className="custom-list">
            {state.customs.map((c, i) => (
              <li key={c.text}>
                <span className="mono-label">{c.kind}</span>
                <span className="grow">{c.text}</span>
                <button
                  type="button"
                  className="del-btn"
                  aria-label={`Delete custom square: ${c.text}`}
                  onClick={() => {
                    removeCustom(i);
                    toast("Custom square removed");
                  }}
                >
                  x
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
