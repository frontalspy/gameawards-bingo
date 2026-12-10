import { SiteHeader } from "../components/SiteHeader";
import { CardEventPicker, CardSection } from "../features/card";
import { CustomSquaresPanel, PoolBrowser } from "../features/pool";
import { SharePanel } from "../features/share";
import "./home.css";

export function HomePage(): React.JSX.Element {
  return (
    <div className="wrap">
      <SiteHeader>
        <div className="masthead-side">
          <CardEventPicker />
        </div>
      </SiteHeader>
      <main>
        <CardSection>
          <CustomSquaresPanel />
        </CardSection>
        <div className="below">
          <SharePanel />
          <PoolBrowser />
        </div>
      </main>
      <footer className="site-footer">
        <p>
          Game Awards squares follow the community bingo at gamedle.wtf, blended
          with extra predictions and memes.
        </p>
        <p className="mono-label">Free space counts. It always counts.</p>
      </footer>
    </div>
  );
}
