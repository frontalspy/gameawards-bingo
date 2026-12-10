import { type RefObject, useEffect, useLayoutEffect } from "react";
import { fitAllText } from "../fitText";

/** Re-fits every square after the card changes, on resize, and when webfonts land. */
export function useFitText(
  gridRef: RefObject<HTMLElement | null>,
  cardKey: string
): void {
  useLayoutEffect(() => {
    // cardKey is the dependency: refit whenever any square's text or image changes.
    if (cardKey && gridRef.current) fitAllText(gridRef.current);
  }, [gridRef, cardKey]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const refit = (): void => fitAllText(grid);
    const observer = new ResizeObserver(refit);
    observer.observe(grid);
    document.fonts?.ready.then(refit);
    return () => observer.disconnect();
  }, [gridRef]);
}
