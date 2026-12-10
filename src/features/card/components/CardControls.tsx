import { useToast } from "../../../components/Toast";
import { EVENTS } from "../../events";
import { useBingo } from "../BingoContext";
import { MemeMeter } from "./MemeMeter";

export function CardControls(): React.JSX.Element {
  const { state, editing, newCard, setEditing, clearMarks, resetAll } =
    useBingo();
  const notify = useToast();
  return (
    <div className="controls">
      <button
        type="button"
        className="btn primary start"
        onClick={() => {
          newCard();
          notify(`New ${EVENTS[state.event].short} card dealt. Good luck.`);
        }}
      >
        Generate new bingo card
      </button>
      <div className="control-grid">
        <MemeMeter />
        <div className="control-row">
          <button
            type="button"
            className="btn"
            aria-pressed={editing}
            onClick={() => {
              setEditing(!editing);
              if (!editing) notify("Edit mode on. Tap a square.");
            }}
          >
            {editing ? "Done editing" : "Edit card"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              clearMarks();
              notify("Marks cleared");
            }}
          >
            Clear marks
          </button>
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              resetAll();
              notify("Everything reset. Fresh card dealt.");
            }}
          >
            Reset all
          </button>
        </div>
      </div>
    </div>
  );
}
