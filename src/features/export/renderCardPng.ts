import type { Square } from "../../types";

export interface CardTheme {
  stage: string;
  paper: string;
  paperInk: string;
  daub: string;
  accent: string;
}

export interface RenderInput {
  squares: readonly Square[];
  marked: readonly boolean[];
  eventName: string;
  freeSub: string;
  theme: CardTheme;
  lineCount: number;
}

const DISPLAY = "'Big Shoulders Display'";
const BODY = "'Barlow Semi Condensed'";
const MONO = "'IBM Plex Mono'";

const WIDTH = 1080;
const MARGIN = 48;
const BALLOT_PAD = 24;
const LETTERS_H = 96;
const LINE = 2;
const MIN_FONT = 14;

/** Greedy word wrap; a word wider than maxWidth gets its own line. */
export function wrapText(
  measure: (text: string) => number,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const test = current ? `${current} ${word}` : word;
    if (current && measure(test) > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadFonts(): Promise<unknown> {
  return Promise.all([
    document.fonts.load(`900 40px ${DISPLAY}`),
    document.fonts.load(`600 20px ${BODY}`),
    document.fonts.load(`700 20px ${BODY}`),
    document.fonts.load(`500 16px ${MONO}`),
  ]);
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number
): void {
  const side = Math.min(img.width, img.height);
  ctx.drawImage(
    img,
    (img.width - side) / 2,
    (img.height - side) / 2,
    side,
    side,
    x,
    y,
    size,
    size
  );
}

interface Fit {
  lines: string[];
  size: number;
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  box: number,
  maxLines: number
): Fit {
  let size = 32;
  for (;;) {
    ctx.font = `700 ${size}px ${BODY}`;
    const lines = wrapText((s) => ctx.measureText(s).width, text, box);
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
    if (
      size <= MIN_FONT ||
      (lines.length <= maxLines &&
        lines.length * size * 1.12 <= box &&
        widest <= box)
    ) {
      return { lines, size };
    }
    size -= 1;
  }
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  fit: Fit,
  cx: number,
  cy: number
): void {
  const lh = fit.size * 1.12;
  const top = cy - ((fit.lines.length - 1) * lh) / 2;
  for (const [i, line] of fit.lines.entries())
    ctx.fillText(line, cx, top + i * lh);
}

function drawStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cell: number,
  color: string
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = 9;
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.arc(cx, cy, cell * 0.38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function drawCell(
  ctx: CanvasRenderingContext2D,
  input: RenderInput,
  index: number,
  x: number,
  y: number,
  cell: number,
  img: HTMLImageElement | null
): void {
  const { theme } = input;
  const square = input.squares[index] as Square;
  const isMarked = input.marked[index] === true;
  const inner = cell - LINE * 2;
  const ix = x + LINE / 2;
  const iy = y + LINE / 2;
  const cx = x + cell / 2;
  const cy = y + cell / 2;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (square.kind === "free") {
    ctx.fillStyle = theme.paperInk;
    ctx.fillRect(ix, iy, cell - LINE, cell - LINE);
    ctx.fillStyle = theme.paper;
    ctx.font = `900 56px ${DISPLAY}`;
    ctx.fillText("FREE", cx, cy - 22);
    const fit = fitText(ctx, input.freeSub, inner - 24, 4);
    ctx.font = `600 ${Math.min(fit.size, 22)}px ${BODY}`;
    drawLines(
      ctx,
      { lines: fit.lines, size: Math.min(fit.size, 22) },
      cx,
      cy + 34
    );
    return;
  }

  ctx.fillStyle = theme.paper;
  ctx.fillRect(ix, iy, cell - LINE, cell - LINE);
  if (isMarked) {
    ctx.fillStyle = "rgb(0 0 0 / 0.12)";
    ctx.fillRect(ix, iy, cell - LINE, cell - LINE);
  }
  if (img) {
    drawCover(ctx, img, ix, iy, cell - LINE);
    ctx.fillStyle = "rgb(0 0 0 / 0.78)";
    ctx.fillRect(ix + 6, cy - 44, cell - LINE - 12, 88);
  }

  const fit = fitText(ctx, square.text, inner - 28, img ? 3 : 7);
  ctx.fillStyle = img ? "#fff" : theme.paperInk;
  drawLines(ctx, fit, cx, cy);

  if (isMarked) drawStamp(ctx, cx, cy, cell, theme.daub);
}

export async function renderCard(
  input: RenderInput
): Promise<HTMLCanvasElement> {
  const { theme } = input;
  const [images] = await Promise.all([
    Promise.all(
      input.squares.map((sq) =>
        sq.img ? loadImage(sq.img) : Promise.resolve(null)
      )
    ),
    loadFonts(),
  ]);

  const gridW = WIDTH - MARGIN * 2 - BALLOT_PAD * 2;
  const cell = gridW / 5;
  const ballotY = 150;
  const ballotH = BALLOT_PAD + LETTERS_H + gridW + BALLOT_PAD;
  const height = ballotY + ballotH + 90;

  const canvas = document.createElement("canvas");
  canvas.width = WIDTH;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available");

  ctx.fillStyle = theme.stage;
  ctx.fillRect(0, 0, WIDTH, height);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = theme.accent;
  ctx.font = `500 22px ${MONO}`;
  ctx.fillText("SHOWCASE BINGO", WIDTH / 2, 56);
  ctx.fillStyle = theme.paper;
  ctx.font = `900 64px ${DISPLAY}`;
  ctx.fillText(input.eventName.toUpperCase(), WIDTH / 2, 120);

  const ballotW = WIDTH - MARGIN * 2;
  ctx.fillStyle = "#000";
  ctx.fillRect(MARGIN + 10, ballotY + 10, ballotW, ballotH);
  ctx.fillStyle = theme.paper;
  ctx.fillRect(MARGIN, ballotY, ballotW, ballotH);

  const gx = MARGIN + BALLOT_PAD;
  const gy = ballotY + BALLOT_PAD + LETTERS_H;
  ctx.fillStyle = theme.paperInk;
  ctx.textBaseline = "middle";
  ctx.font = `900 80px ${DISPLAY}`;
  [..."BINGO"].forEach((letter, i) => {
    ctx.fillText(
      letter,
      gx + cell * i + cell / 2,
      ballotY + BALLOT_PAD + LETTERS_H / 2
    );
  });

  ctx.fillStyle = theme.paperInk;
  ctx.fillRect(gx - LINE / 2, gy - LINE / 2, gridW + LINE, gridW + LINE);
  input.squares.forEach((_, i) => {
    drawCell(
      ctx,
      input,
      i,
      gx + (i % 5) * cell,
      gy + Math.floor(i / 5) * cell,
      cell,
      images[i] ?? null
    );
  });

  const markedCount = input.marked.filter(Boolean).length;
  const bingo = input.lineCount > 0 ? " · BINGO!" : "";
  ctx.fillStyle = theme.paper;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = `500 24px ${MONO}`;
  ctx.fillText(
    `Marked ${markedCount}/25 · Lines ${input.lineCount}${bingo}`,
    WIDTH / 2,
    ballotY + ballotH + 62
  );
  return canvas;
}
