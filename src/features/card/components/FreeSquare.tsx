import type { EventInfo } from "../../../types";
import { FreeIcon } from "../../events";

interface FreeSquareProps {
  event: EventInfo;
}

export function FreeSquare({ event }: FreeSquareProps): React.JSX.Element {
  return (
    <div
      className="sq free"
      role="img"
      aria-label={`Free space. ${event.freeSub} Always marked.`}
    >
      <FreeIcon event={event.key} />
      <span className="free-label">{event.freeLabel}</span>
      <span className="free-sub">{event.freeSub}</span>
    </div>
  );
}
