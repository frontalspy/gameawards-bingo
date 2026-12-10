import { useBingo } from "../BingoContext";

/** The readout starts trembling here and gets angrier up to 100%. */
const SHAKE_FROM = 60;

export function MemeMeter(): React.JSX.Element {
  const { state, setMemeRatio } = useBingo();
  return (
    <div className="meter">
      <div className="meter-head">
        <label htmlFor="memeRatio" className="mono-label">
          Meme-o-meter
        </label>
        <output htmlFor="memeRatio" className="meter-value">
          <span
            className="meter-pct"
            data-shake={state.memeRatio >= SHAKE_FROM}
            style={
              {
                fontSize: `${1 + (state.memeRatio / 100) * 1.8}em`,
                "--amp": Math.max(
                  0,
                  ((state.memeRatio - SHAKE_FROM) / (100 - SHAKE_FROM)) * 5
                ).toFixed(2),
              } as React.CSSProperties
            }
          >
            {state.memeRatio}%
          </span>{" "}
          memes
        </output>
      </div>
      <input
        id="memeRatio"
        type="range"
        min={0}
        max={100}
        step={5}
        value={state.memeRatio}
        style={{ "--fill": `${state.memeRatio}%` } as React.CSSProperties}
        onChange={(e) => setMemeRatio(Number(e.target.value))}
      />
      <div className="meter-ends mono-label">
        <span>All predictions</span>
        <span>Full chaos</span>
      </div>
      <p className="note-small">Applies to the next new card.</p>
    </div>
  );
}
