import type { ReactNode } from "react";
import "./site-header.css";

interface SiteHeaderProps {
  children?: ReactNode;
}

export function SiteHeader({ children }: SiteHeaderProps): React.JSX.Element {
  return (
    <header className="masthead">
      <div className="masthead-title">
        <p className="mono-label">
          <span className="lamp" aria-hidden="true" /> Live bingo for gaming
          showcases
        </p>
        <h1>
          Showcase <span>Bingo</span>
        </h1>
        <p className="tagline">
          One card for every hype train on the calendar: The Game Awards,
          Nintendo Directs, Xbox and PlayStation showcases, Summer Game Fest.
          Predictions, memes, and at least one square about Silksong.
        </p>
      </div>
      {children}
    </header>
  );
}
