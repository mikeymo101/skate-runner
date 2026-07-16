// hud.ts - score display and screens, drawn with a tiny bitmap font.
// Browser fillText antialiases (blurry at 6x scale), so we draw every glyph
// ourselves from 3x5 pixel maps. That keeps text as crisp as the sprites.

import { VIEW_W, VIEW_H } from './main'

const GLYPH_W = 3
const GLYPH_H = 5

// Each glyph is 5 rows of 3 cells; '#' = pixel on.
const FONT: Record<string, string[]> = {
  '0': ['###', '#.#', '#.#', '#.#', '###'],
  '1': ['.#.', '##.', '.#.', '.#.', '###'],
  '2': ['###', '..#', '###', '#..', '###'],
  '3': ['###', '..#', '###', '..#', '###'],
  '4': ['#.#', '#.#', '###', '..#', '..#'],
  '5': ['###', '#..', '###', '..#', '###'],
  '6': ['###', '#..', '###', '#.#', '###'],
  '7': ['###', '..#', '.#.', '.#.', '.#.'],
  '8': ['###', '#.#', '###', '#.#', '###'],
  '9': ['###', '#.#', '###', '..#', '###'],
  A: ['.#.', '#.#', '###', '#.#', '#.#'],
  B: ['##.', '#.#', '##.', '#.#', '##.'],
  C: ['###', '#..', '#..', '#..', '###'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  G: ['###', '#..', '#.#', '#.#', '###'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '###'],
  K: ['#.#', '##.', '#..', '##.', '#.#'],
  L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#.#', '###', '###', '#.#', '#.#'],
  N: ['##.', '#.#', '#.#', '#.#', '#.#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  P: ['##.', '#.#', '##.', '#..', '#..'],
  Q: ['###', '#.#', '#.#', '###', '..#'],
  R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['###', '#..', '###', '..#', '###'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'],
  W: ['#.#', '#.#', '#.#', '###', '#.#'],
  X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
  Z: ['###', '..#', '.#.', '#..', '###'],
  '!': ['.#.', '.#.', '.#.', '...', '.#.'],
  '.': ['...', '...', '...', '...', '.#.'],
  '-': ['...', '...', '###', '...', '...'],
  ':': ['...', '.#.', '...', '.#.', '...'],
  ' ': ['...', '...', '...', '...', '...'],
}

export function textWidth(text: string, scale = 1): number {
  return text.length * (GLYPH_W + 1) * scale - scale
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
): void {
  ctx.fillStyle = color
  let cx = x
  for (const ch of text.toUpperCase()) {
    const glyph = FONT[ch] ?? FONT[' ']
    for (let row = 0; row < GLYPH_H; row++) {
      for (let col = 0; col < GLYPH_W; col++) {
        if (glyph[row][col] === '#') {
          ctx.fillRect(cx + col * scale, y + row * scale, scale, scale)
        }
      }
    }
    cx += (GLYPH_W + 1) * scale
  }
}

export function drawTextCentered(
  ctx: CanvasRenderingContext2D,
  text: string,
  y: number,
  color: string,
  scale = 1,
): void {
  drawText(ctx, text, Math.floor((VIEW_W - textWidth(text, scale)) / 2), y, color, scale)
}

export function drawScore(ctx: CanvasRenderingContext2D, score: number, best: number): void {
  drawText(ctx, `SCORE ${String(score).padStart(5, '0')}`, 6, 6, '#fff3d8')
  if (best > 0) {
    const label = `BEST ${String(best).padStart(5, '0')}`
    drawText(ctx, label, VIEW_W - textWidth(label) - 6, 6, '#ffd84f')
  }
}

export function drawGameOver(
  ctx: CanvasRenderingContext2D,
  score: number,
  best: number,
  newBest: boolean,
): void {
  ctx.fillStyle = 'rgba(20, 10, 35, 0.6)'
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)
  drawTextCentered(ctx, 'GAME OVER', 54, '#ff4fa3', 3)
  drawTextCentered(ctx, `SCORE ${score}`, 84, '#fff3d8', 2)
  if (newBest) {
    drawTextCentered(ctx, 'NEW BEST!', 102, '#ffd84f', 2)
  } else {
    drawTextCentered(ctx, `BEST ${best}`, 102, '#ffd84f', 1)
  }
  drawTextCentered(ctx, 'PRESS JUMP TO RESTART', 126, '#7de8e0', 1)
}

export function drawTitle(ctx: CanvasRenderingContext2D, best: number): void {
  // Drop shadow first, then the title over it.
  drawTextCentered(ctx, 'SKATE RUNNER', 43, '#1a1226', 4)
  drawTextCentered(ctx, 'SKATE RUNNER', 40, '#ff4fa3', 4)
  drawTextCentered(ctx, 'TAP OR SPACE TO JUMP', 78, '#7de8e0', 1)
  if (best > 0) drawTextCentered(ctx, `BEST ${best}`, 94, '#ffd84f', 1)
}
