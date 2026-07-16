// player.ts - the skater: position, gravity, and jumping.
// The player never moves horizontally; the world scrolls past instead.

import type { Input } from './main'
import { SKATER_AIR, SKATER_RIDE } from './sprites'

// The street surface, in virtual pixels from the top of the screen.
export const GROUND_Y = 150

// Tuning knobs. Units are virtual pixels and seconds.
const GRAVITY = 1350
const JUMP_VELOCITY = -335
// Releasing the button mid-rise clamps upward speed to this, so a quick tap
// gives a short hop and holding gives the full jump.
const JUMP_CUT_VELOCITY = -120

export interface Player {
  x: number // left edge of the hitbox (fixed)
  y: number // feet position - equals GROUND_Y when on the ground
  vy: number
  w: number
  h: number
  onGround: boolean
  animTime: number // drives the ride-pump animation
}

export function createPlayer(): Player {
  return { x: 56, y: GROUND_Y, vy: 0, w: 14, h: 20, onGround: true, animTime: 0 }
}

export function updatePlayer(p: Player, input: Input, dt: number): void {
  if (input.jumpPressed && p.onGround) {
    p.vy = JUMP_VELOCITY
    p.onGround = false
  }

  if (!input.jumpHeld && p.vy < JUMP_CUT_VELOCITY) {
    p.vy = JUMP_CUT_VELOCITY
  }

  p.vy += GRAVITY * dt
  p.y += p.vy * dt

  if (p.y >= GROUND_Y) {
    p.y = GROUND_Y
    p.vy = 0
    p.onGround = true
  }

  p.animTime += dt
}

export function drawPlayer(ctx: CanvasRenderingContext2D, p: Player): void {
  // Sprite is 16x22 with the wheels on its bottom row; the hitbox is 14x20,
  // so the sprite draws 1px wider on each side, feet pinned to p.y.
  const sprite = p.onGround
    ? SKATER_RIDE[Math.floor(p.animTime * 6) % SKATER_RIDE.length]
    : SKATER_AIR
  ctx.drawImage(sprite.canvas, p.x - 1, Math.round(p.y) - sprite.h)
}
