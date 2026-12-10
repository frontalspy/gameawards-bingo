import { useToast } from "../../../components/Toast";
import { useBingo } from "../../card/BingoContext";
import { encodeCard } from "../../card/share";
import { ExportButton } from "../../export";
import "../share.css";

export function SharePanel(): React.JSX.Element {
  const { state } = useBingo();
  const toast = useToast();

  const copyLink = async (): Promise<void> => {
    const link = `${window.location.origin}${window.location.pathname}?card=${encodeCard(state).replace(/^SB1\./, "")}`;
    try {
      await navigator.clipboard.writeText(link);
      toast(
        state.squares.some((s) => s.img)
          ? "Link copied. Images don't travel in links, use Export PNG for those."
          : "Link copied. Send it to your watch party."
      );
    } catch {
      toast("Copy failed. This browser blocked the clipboard.");
    }
  };

  return (
    <section className="panel" aria-label="Share your card">
      <h2>Share your card</h2>
      <p className="desc">
        Copy a link to this exact card for your watch party, or export it as a
        picture.
      </p>
      <div className="share-actions">
        <button type="button" className="btn" onClick={copyLink}>
          Copy link
        </button>
        <ExportButton />
      </div>
    </section>
  );
}
