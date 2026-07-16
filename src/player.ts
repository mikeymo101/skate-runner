// player.ts - the skater: position, gravity, and jumping.
// The player never moves horizontally; the world scrolls past instead.

import type { Input } from './main'
import { BOARD, SKATER_AIR, SKATER_AIR_NOBOARD, SKATER_RIDE } from './sprites'

// The street surface, in virtual pixels from the top of the screen.
export const GROUND_Y = 150

// Tuning knobs. Units are virtual pixels and seconds.
const GRAVITY = 1350
const JUMP_VELOCITY = -335
// Releasing the button mid-rise clamps upward speed to this, so a quick tap
// gives a short hop and holding gives the full jump.
const JUMP_CUT_VELOCITY = -120
// The mid-air second jump. Slightly weaker than the first.
const DOUBLE_JUMP_VELOCITY = -300

// How long a trick takes to complete. Land before it finishes and you bail.
// Tuned against the double jump: -300 of upward impulse buys at least 0.46s
// of air, so a trick thrown while rising always has time to finish. Tricks
// thrown on the way down are still a gamble - that's the game.
const TRICK_DURATION = 0.35
// Tricks can only START with this much air under the wheels, so a panic tap
// right before landing doesn't become an accidental bail.
const TRICK_MIN_HEIGHT = 16

// Something noteworthy the player did this tick; main.ts reacts to these.
export type PlayerEvent = 'trick' | 'bail' | null

export interface Player {
  x: number // left edge of the hitbox (fixed)
  y: number // feet position - equals GROUND_Y when on the ground
  vy: number
  w: number
  h: number
  onGround: boolean
  animTime: number // drives the ride-pump animation
  tricking: boolean
  trickTime: number
  airJumps: number // double jumps left before touching down again
}

export function createPlayer(): Player {
  return {
    x: 56,
    y: GROUND_Y,
    vy: 0,
    w: 14,
    h: 20,
    onGround: true,
    animTime: 0,
    tricking: false,
    trickTime: 0,
    airJumps: 1,
  }
}

export function updatePlayer(p: Player, input: Input, dt: number): PlayerEvent {
  let event: PlayerEvent = null

  // One button, three meanings: jump from the ground, double jump in the
  // air, and once the double jump is spent, throw a trick.
  if (input.jumpPressed) {
    if (p.onGround) {
      p.vy = JUMP_VELOCITY
      p.onGround = false
    } else if (p.airJumps > 0) {
      p.vy = DOUBLE_JUMP_VELOCITY
      p.airJumps--
    } else if (!p.tricking && p.y < GROUND_Y - TRICK_MIN_HEIGHT) {
      p.tricking = true
      p.trickTime = 0
    }
  }

  if (!input.jumpHeld && p.vy < JUMP_CUT_VELOCITY) {
    p.vy = JUMP_CUT_VELOCITY
  }

  if (p.tricking) {
    p.trickTime += dt
    if (p.trickTime >= TRICK_DURATION) {
      p.tricking = false
      event = 'trick' // completed in the air - points!
    }
  }

  p.vy += GRAVITY * dt
  p.y += p.vy * dt

  if (p.y >= GROUND_Y) {
    if (p.tricking) event = 'bail' // hit the ground mid-spin
    p.y = GROUND_Y
    p.vy = 0
    p.onGround = true
    p.airJumps = 1
  }

  p.animTime += dt
  return event
}

export function drawPlayer(ctx: CanvasRenderingContext2D, p: Player): void {
  // Sprite is 16x22 with the wheels on its bottom row; the hitbox is 14x20,
  // so the sprite draws 1px wider on each side, feet pinned to p.y.
  if (p.tricking) {
    ctx.drawImage(SKATER_AIR_NOBOARD.canvas, p.x - 1, Math.round(p.y) - SKATER_AIR_NOBOARD.h)
    // The board spins in quarter-turn steps under the skater's feet -
    // smooth rotation would smear the pixels, stepped rotation stays chunky.
    const quarter = Math.floor((p.trickTime / TRICK_DURATION) * 4) % 4
    ctx.save()
    ctx.translate(p.x + 7, Math.round(p.y) - 4)
    ctx.rotate((quarter * Math.PI) / 2)
    ctx.drawImage(BOARD.canvas, -7, -2)
    ctx.restore()
    return
  }

  const sprite = p.onGround
    ? SKATER_RIDE[Math.floor(p.animTime * 6) % SKATER_RIDE.length]
    : SKATER_AIR
  ctx.drawImage(sprite.canvas, p.x - 1, Math.round(p.y) - sprite.h)
}
