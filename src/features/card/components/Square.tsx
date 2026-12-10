import type { Square as SquareModel } from "../../../types";

interface SquareProps {
  square: SquareModel;
  marked: boolean;
  oneAway: boolean;
  onWinningLine: boolean;
  editing: boolean;
  onSquareTap: () => void;
}

export function Square({
  square,
  marked,
  oneAway,
  onWinningLine,
  editing,
  onSquareTap,
}: SquareProps): React.JSX.Element {
  const kindLabel = square.kind === "meme" ? "meme" : "prediction";
  const label = [
    square.text,
    square.custom ? "your square" : kindLabel,
    marked ? "marked" : null,
  ]
    .filter(Boolean)
    .join(", ");
  return (
    <button
      type="button"
      className="sq"
      data-cell
      data-kind={square.kind}
      data-marked={marked}
      data-hot={oneAway}
      data-win={onWinningLine}
      data-editing={editing}
      aria-pressed={editing ? undefined : marked}
      aria-label={editing ? `Edit square: ${label}` : label}
      onClick={onSquareTap}
    >
      {square.img ? <img className="sq-img" src={square.img} alt="" /> : null}
      <span className="sq-text" data-fit>
        {square.text}
      </span>
      {square.custom ? <span className="sq-tag">yours</span> : null}
    </button>
  );
}
