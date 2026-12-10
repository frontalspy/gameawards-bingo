import { useToast } from "../../components/Toast";
import { useBingo } from "../card/BingoContext";
import { EVENTS } from "../events/data/events";
import { renderCard } from "./renderCardPng";

function cssVar(name: string): string {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

export function ExportButton(): React.JSX.Element {
  const { state, lines } = useBingo();
  const toast = useToast();

  const onClick = async (): Promise<void> => {
    const event = EVENTS[state.event];
    const canvas = await renderCard({
      squares: state.squares,
      marked: state.marked,
      eventName: event.name,
      freeSub: event.freeSub,
      theme: {
        stage: cssVar("--stage"),
        paper: cssVar("--paper"),
        paperInk: cssVar("--paper-ink"),
        daub: cssVar("--daub"),
        accent: cssVar("--accent"),
      },
      lineCount: lines.done.length,
    });
    const link = document.createElement("a");
    link.download = `showcase-bingo-${state.event}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast("PNG downloaded");
  };

  return (
    <button type="button" className="btn" onClick={onClick}>
      Export PNG
    </button>
  );
}
