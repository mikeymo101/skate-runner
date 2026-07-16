// world.ts — the scrolling street. Owns the scroll position and speed;
// obstacles join in chunk 2.

import { VIEW_W, VIEW_H } from './main'
import { GROUND_Y } from './player'

export interface World {
  scrollX: number // how far we've skated, in virtual pixels
  speed: number // current scroll speed, px/s
}

export function createWorld(): World {
  return { scrollX: 0, speed: 130 }
}

export function updateWorld(w: World, dt: number): void {
  w.scrollX += w.speed * dt
}

export function drawWorld(ctx: CanvasRenderingContext2D, w: World): void {
  // Placeholder sky — the sunset gradient lands in chunk 3.
  ctx.fillStyle = '#2b1e4f'
  ctx.fillRect(0, 0, VIEW_W, VIEW_H)

  // Street
  ctx.fillStyle = '#3a3a45'
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y)

  // Curb line
  ctx.fillStyle = '#6a6a78'
  ctx.fillRect(0, GROUND_Y, VIEW_W, 2)

  // Lane dashes scroll left as the world moves — this is what sells motion.
  const DASH_SPACING = 48
  const offset = -(w.scrollX % DASH_SPACING)
  ctx.fillStyle = '#c9c93e'
  for (let x = offset; x < VIEW_W; x += DASH_SPACING) {
    ctx.fillRect(x, GROUND_Y + 18, 20, 3)
  }
}
