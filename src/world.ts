// world.ts - the scrolling street: scroll position, speed, obstacle
// spawning, and collision. Obstacles live in WORLD coordinates (total
// distance skated); subtract scrollX to get their on-screen position.

import { VIEW_W, VIEW_H } from './main'
import { GROUND_Y, type Player } from './player'
import { drawBackground } from './background'
import { CONE, HYDRANT, TRASHCAN, type Sprite } from './sprites'

export type ObstacleKind = 'cone' | 'hydrant' | 'trashcan'

export interface Obstacle {
  x: number // world x of the left edge
  w: number
  h: number
  kind: ObstacleKind
}

export interface World {
  scrollX: number // how far we've skated, in virtual pixels
  speed: number // current scroll speed, px/s
  obstacles: Obstacle[]
  nextSpawnX: number // world x where the next obstacle appears
}

const SIZES: Record<ObstacleKind, { w: number; h: number }> = {
  cone: { w: 9, h: 10 },
  hydrant: { w: 10, h: 14 },
  trashcan: { w: 13, h: 18 },
}

const KINDS: ObstacleKind[] = ['cone', 'hydrant', 'trashcan']

export function createWorld(): World {
  return {
    scrollX: 0,
    speed: 140,
    obstacles: [],
    // First obstacle arrives after a grace period so the player can settle in.
    nextSpawnX: VIEW_W * 1.8,
  }
}

// The ride gets faster forever (capped), which is the whole difficulty curve.
const SPEED_RAMP = 6.5 // px/s gained per second
const MAX_SPEED = 340

export function updateWorld(w: World, dt: number): void {
  w.speed = Math.min(w.speed + SPEED_RAMP * dt, MAX_SPEED)
  w.scrollX += w.speed * dt

  // Spawn ahead of the right screen edge until we're stocked up.
  while (w.nextSpawnX < w.scrollX + VIEW_W + 60) {
    const kind = KINDS[Math.floor(Math.random() * KINDS.length)]
    const first: Obstacle = { x: w.nextSpawnX, kind, ...SIZES[kind] }
    w.obstacles.push(first)

    // Past speed 200 the street starts throwing pairs - two obstacles close
    // enough that they must be cleared in one jump.
    if (w.speed > 200 && Math.random() < 0.25) {
      const kind2 = KINDS[Math.floor(Math.random() * KINDS.length)]
      w.obstacles.push({
        x: first.x + first.w + 5 + Math.floor(Math.random() * 6),
        kind: kind2,
        ...SIZES[kind2],
      })
    }

    // Minimum gap scales with speed so every layout stays jumpable, but the
    // scale factor tightens as the run goes on - less breathing room.
    const gapFactor = Math.max(0.62, 0.85 - (w.speed - 140) * 0.001)
    const minGap = w.speed * gapFactor
    w.nextSpawnX += minGap + Math.random() * minGap * 1.3
  }

  // Drop obstacles that scrolled off the left edge.
  while (w.obstacles.length > 0 && w.obstacles[0].x + w.obstacles[0].w < w.scrollX - 40) {
    w.obstacles.shift()
  }
}

export function collides(w: World, p: Player): boolean {
  // Shrink hitboxes by a pixel or two - near-misses that LOOK clean should
  // play clean. Generous collision feels fair; exact collision feels cheap.
  const px = p.x + 2
  const pw = p.w - 4
  const pTop = p.y - p.h + 2

  for (const ob of w.obstacles) {
    const ox = ob.x - w.scrollX + 1
    const ow = ob.w - 2
    const oTop = GROUND_Y - ob.h + 1
    if (px < ox + ow && px + pw > ox && p.y > oTop && pTop < GROUND_Y) {
      return true
    }
  }
  return false
}

const SPRITES: Record<ObstacleKind, Sprite> = {
  cone: CONE,
  hydrant: HYDRANT,
  trashcan: TRASHCAN,
}

export function drawWorld(ctx: CanvasRenderingContext2D, w: World): void {
  drawBackground(ctx, w.scrollX)

  // Street
  ctx.fillStyle = '#3a3a45'
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y)

  // Curb line
  ctx.fillStyle = '#6a6a78'
  ctx.fillRect(0, GROUND_Y, VIEW_W, 2)

  // Lane dashes scroll left as the world moves - this is what sells motion.
  const DASH_SPACING = 48
  const offset = -(w.scrollX % DASH_SPACING)
  ctx.fillStyle = '#c9c93e'
  for (let x = offset; x < VIEW_W; x += DASH_SPACING) {
    ctx.fillRect(x, GROUND_Y + 18, 20, 3)
  }

  for (const ob of w.obstacles) {
    const sx = Math.round(ob.x - w.scrollX)
    if (sx > VIEW_W || sx + ob.w < 0) continue
    ctx.drawImage(SPRITES[ob.kind].canvas, sx, GROUND_Y - ob.h)
  }
}
