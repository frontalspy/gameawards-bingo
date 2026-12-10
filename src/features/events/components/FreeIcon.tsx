import type { EventKey } from "../../../types";

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 3,
} as const;

const ICONS: Record<EventKey, React.JSX.Element> = {
  tga: (
    <g>
      <path d="M14 6h20v6c0 7-4 12-10 12S14 19 14 12V6z" fill="currentColor" />
      <path
        {...STROKE}
        d="M14 9H7c0 6 3 9 8 10M34 9h7c0 6-3 9-8 10M24 24v6M15 38h18M19 30h10l1 8H18l-1-8z"
      />
    </g>
  ),
  nintendo: (
    <path
      fill="currentColor"
      d="M24 4l5.6 12.9L44 18.5 33.4 27.9 36.6 42 24 34.6 11.4 42l3.2-14.1L4 18.5l14.4-1.6z"
    />
  ),
  xbox: (
    <g {...STROKE}>
      <rect x="6" y="15" width="36" height="20" rx="9" />
      <path d="M16 22v6M13 25h6" strokeLinecap="square" />
      <circle cx="31" cy="23" r="1.6" fill="currentColor" />
      <circle cx="35" cy="28" r="1.6" fill="currentColor" />
    </g>
  ),
  playstation: (
    <g {...STROKE}>
      <path d="M10 12l14 20L38 12" />
      <circle cx="24" cy="36" r="5" />
      <path d="M8 34h9M31 34h9M12 8v8M36 8v8" strokeLinecap="square" />
    </g>
  ),
  sgf: (
    <g {...STROKE}>
      <circle cx="24" cy="24" r="8" fill="currentColor" stroke="none" />
      <path d="M24 4v7M24 37v7M4 24h7M37 24h7M10 10l5 5M33 33l5 5M38 10l-5 5M15 33l-5 5" />
    </g>
  ),
  generic: (
    <g {...STROKE}>
      <path d="M18 6v10M30 6v10M12 16h24v14a12 12 0 0 1-24 0V16z" />
      <circle cx="19" cy="24" r="1.4" fill="currentColor" />
      <circle cx="29" cy="24" r="1.4" fill="currentColor" />
      <path d="M10 36l-4 6M38 36l4 6" />
    </g>
  ),
};

interface FreeIconProps {
  event: EventKey;
}

export function FreeIcon({ event }: FreeIconProps): React.JSX.Element {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      {ICONS[event]}
    </svg>
  );
}
