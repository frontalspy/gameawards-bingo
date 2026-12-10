import { useRef } from "react";
import { EVENTS } from "../../events";
import { useBingo } from "../BingoContext";
import { FREE_INDEX } from "../calculations";
import { useFitText } from "../hooks/useFitText";
import { FreeSquare } from "./FreeSquare";
import { Square } from "./Square";

interface CardGridProps {
  onSquareEdit: (index: number) => void;
}

export function CardGrid({ onSquareEdit }: CardGridProps): React.JSX.Element {
  const { state, lines, editing, toggleMark } = useBingo();
  const gridRef = useRef<HTMLFieldSetElement>(null);
  useFitText(
    gridRef,
    state.squares.map((s) => `${s.text}|${s.img ? 1 : 0}`).join("\n")
  );

  return (
    <fieldset className="grid" ref={gridRef}>
      <legend className="sr-only">Bingo card</legend>
      {state.squares.map((square, index) =>
        index === FREE_INDEX ? (
          <FreeSquare key="free" event={EVENTS[state.event]} />
        ) : (
          <Square
            // Squares are positional: the same text can be swapped in and out of a slot.
            // biome-ignore lint/suspicious/noArrayIndexKey: slot index is the identity
            key={index}
            square={square}
            marked={state.marked[index] ?? false}
            oneAway={lines.hot.has(index)}
            onWinningLine={lines.winning.has(index)}
            editing={editing}
            onSquareTap={() =>
              editing ? onSquareEdit(index) : toggleMark(index)
            }
          />
        )
      )}
    </fieldset>
  );
}
