/*
  Shrink-to-fit: binary-search the largest font size at which a square's text
  fits its cell with no overflow and no mid-word breaks.
*/
const MIN_SIZE = 6.5;
const measureCtx = document.createElement("canvas").getContext("2d");

function widestWord(el: HTMLElement, size: number): number {
  if (!measureCtx) return 0;
  const cs = getComputedStyle(el);
  measureCtx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  let widest = 0;
  for (const part of (el.textContent ?? "").split(/[\s\-/]+/)) {
    if (part) widest = Math.max(widest, measureCtx.measureText(part).width);
  }
  return widest;
}

export function fitCellText(cell: HTMLElement): void {
  const txt = cell.querySelector<HTMLElement>("[data-fit]");
  if (!txt) return;
  const cs = getComputedStyle(cell);
  const availW =
    cell.clientWidth -
    Number.parseFloat(cs.paddingLeft) -
    Number.parseFloat(cs.paddingRight) -
    1;
  const availH =
    cell.clientHeight -
    Number.parseFloat(cs.paddingTop) -
    Number.parseFloat(cs.paddingBottom) -
    2;
  if (availW < 10 || availH < 10) return;

  const fits = (size: number): boolean => {
    txt.style.fontSize = `${size}px`;
    if (txt.scrollHeight > availH || txt.scrollWidth > txt.clientWidth + 1)
      return false;
    return widestWord(txt, size) <= availW;
  };

  const max = Math.min(30, Math.max(12, availW * 0.24));
  if (fits(max)) return;
  let lo = MIN_SIZE;
  let hi = max;
  let best = MIN_SIZE;
  while (hi - lo > 0.25) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) {
      best = mid;
      lo = mid;
    } else {
      hi = mid;
    }
  }
  txt.style.fontSize = `${best}px`;
}

export function fitAllText(grid: HTMLElement): void {
  for (const cell of grid.querySelectorAll<HTMLElement>("[data-cell]"))
    fitCellText(cell);
}
