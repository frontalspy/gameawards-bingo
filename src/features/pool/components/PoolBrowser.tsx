import { useBingo } from "../../card/BingoContext";
import { buildPoolSections } from "../poolSections";
import "../pool.css";

export function PoolBrowser(): React.JSX.Element {
  const { state } = useBingo();
  const sections = buildPoolSections(state.event, state.customs, state.squares);
  return (
    <details className="pool">
      <summary>Browse the square pool</summary>
      <div className="pool-body">
        {sections.map((section) => (
          <div key={section.title}>
            <h3>
              {section.title} ({section.entries.length})
            </h3>
            <ul className="pool-list">
              {section.entries.map((entry) => (
                <li
                  key={entry.text}
                  className={entry.onCard ? "on-card" : undefined}
                >
                  {entry.onCard && (
                    <span className="mono-label tag">On card</span>
                  )}
                  {entry.text}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </details>
  );
}
