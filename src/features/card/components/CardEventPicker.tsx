import { useToast } from "../../../components/Toast";
import { EVENTS, EventPicker } from "../../events";
import { useBingo } from "../BingoContext";

export function CardEventPicker(): React.JSX.Element {
  const { state, selectEvent } = useBingo();
  const notify = useToast();
  return (
    <EventPicker
      selectedEvent={state.event}
      onEventSelect={(event) => {
        if (event === state.event) return;
        selectEvent(event);
        notify(`${EVENTS[event].name} card dealt`);
      }}
    />
  );
}
