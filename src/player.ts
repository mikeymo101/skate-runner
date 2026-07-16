// player.ts — the skater: position, gravity, and jumping.
// The player never moves horizontally; the world scrolls past instead.

import type { Input } from './main'

// The street surface, in virtual pixels from the top of the screen.
export const GROUND_Y = 150

// Tuning knobs. Units are virtual pixels and seconds.
const GRAVITY = 1350
const JUMP_VELOCITY = -335

export interface Player {
  x: number // left edge of the hitbox (fixed)
  y: number // feet position — equals GROUND_Y when on the ground
  vy: number
  w: number
  h: number
  onGround: boolean
}

export function createPlayer(): Player {
  return { x: 56, y: GROUND_Y, vy: 0, w: 14, h: 20, onGround: true }
}

export function updatePlayer(p: Player, input: Input, dt: number): void {
  if (input.jumpPressed && p.onGround) {
    p.vy = JUMP_VELOCITY
    p.onGround = false
  }

  p.vy += GRAVITY * dt
  p.y += p.vy * dt

  if (p.y >= GROUND_Y) {
    p.y = GROUND_Y
    p.vy = 0
    p.onGround = true
  }
}

export function drawPlayer(ctx: CanvasRenderingContext2D, p: Player): void {
  // Placeholder art: body box + a board line. Real sprites land in chunk 3.
  ctx.fillStyle = '#ff4fa3'
  ctx.fillRect(p.x, p.y - p.h, p.w, p.h - 3)
  ctx.fillStyle = '#ffd84f'
  ctx.fillRect(p.x - 2, p.y - 3, p.w + 4, 3)
}
