import { type ReactNode, useRef, useState } from "react";
import { EditorDialog } from "../../editor";
import { EVENTS } from "../../events";
import { useBingo } from "../BingoContext";
import { BingoBanner } from "./BingoBanner";
import { CardControls } from "./CardControls";
import { CardGrid } from "./CardGrid";
import "./card.css";

interface CardSectionProps {
  /** Rendered between the controls and the ballot. */
  children?: ReactNode;
}

export function CardSection({ children }: CardSectionProps): React.JSX.Element {
  const { state, editing } = useBingo();
  const [editorIndex, setEditorIndex] = useState<number | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  return (
    <section aria-label="Your bingo card">
      <CardControls />
      {children}
      {editing ? (
        <p className="edit-hint mono-label">
          Edit mode: tap a square to rewrite it, swap it or stick an image on
          it.
        </p>
      ) : null}
      <div className="ballot" ref={frameRef}>
        <header className="ballot-head">
          <p className="mono-label">Official ballot</p>
          <p className="ballot-event">{EVENTS[state.event].name}</p>
        </header>
        <div className="letters" aria-hidden="true">
          {["B", "I", "N", "G", "O"].map((letter) => (
            <span key={letter}>{letter}</span>
          ))}
        </div>
        <CardGrid onSquareEdit={setEditorIndex} />
      </div>
      <BingoBanner
        confettiOrigin={() => frameRef.current?.getBoundingClientRect() ?? null}
      />
      <EditorDialog
        squareIndex={editorIndex}
        onClose={() => setEditorIndex(null)}
      />
    </section>
  );
}
