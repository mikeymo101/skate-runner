// world.ts - the scrolling street: scroll position, speed, obstacle
// spawning, and collision. Obstacles live in WORLD coordinates (total
// distance skated); subtract scrollX to get their on-screen position.

import { VIEW_W, VIEW_H } from './main'
import { GROUND_Y, type Player } from './player'
import { drawBackground } from './background'
import { CONE, HYDRANT, PIGEON, TRASHCAN, type Sprite } from './sprites'

export type ObstacleKind = 'cone' | 'hydrant' | 'trashcan' | 'pigeon'

export interface Obstacle {
  x: number // world x of the left edge
  w: number
  h: number
  kind: ObstacleKind
  yOff: number // height of the obstacle's bottom above the ground
  fly: boolean // flying obstacles drift toward the player faster than the scroll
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
  pigeon: { w: 12, h: 8 },
}

const GROUND_KINDS = ['cone', 'hydrant', 'trashcan'] as const

// Widest cluster each kind can appear in (cones read well in long rows,
// wide cans less so).
const GROUP_CAP: Record<(typeof GROUND_KINDS)[number], number> = {
  cone: 3,
  hydrant: 2,
  trashcan: 2,
}

// Pigeons fly at head height: stay grounded and they pass over you; a
// panicked hop puts you right into them. Appears once the run is fast.
const PIGEON_MIN_SPEED = 220
const PIGEON_CHANCE = 0.15
const PIGEON_Y_OFF = 30
const PIGEON_EXTRA_SPEED = 35 // px/s of drift on top of the world scroll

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

  // Flying obstacles drift toward the player on top of the scroll.
  for (const ob of w.obstacles) {
    if (ob.fly) ob.x -= PIGEON_EXTRA_SPEED * dt
  }

  // Spawn ahead of the right screen edge until we're stocked up. Obstacles
  // come in same-kind clusters (dino-game style); the whole cluster must be
  // cleared in one jump, and cluster size grows with speed.
  while (w.nextSpawnX < w.scrollX + VIEW_W + 60) {
    let groupEnd: number

    if (w.speed > PIGEON_MIN_SPEED && Math.random() < PIGEON_CHANCE) {
      w.obstacles.push({
        x: w.nextSpawnX,
        kind: 'pigeon',
        yOff: PIGEON_Y_OFF,
        fly: true,
        ...SIZES.pigeon,
      })
      groupEnd = w.nextSpawnX + SIZES.pigeon.w
    } else {
      const kind = GROUND_KINDS[Math.floor(Math.random() * GROUND_KINDS.length)]
      const tierCap = w.speed > 260 ? 3 : w.speed > 180 ? 2 : 1
      const count = 1 + Math.floor(Math.random() * Math.min(tierCap, GROUP_CAP[kind]))
      let gx = w.nextSpawnX
      for (let i = 0; i < count; i++) {
        w.obstacles.push({ x: gx, kind, yOff: 0, fly: false, ...SIZES[kind] })
        gx += SIZES[kind].w + 3 + Math.floor(Math.random() * 4)
      }
      groupEnd = gx
    }

    // The breathing room BETWEEN clusters scales with speed so every layout
    // stays jumpable, but the factor tightens as the run goes on.
    const gapFactor = Math.max(0.62, 0.85 - (w.speed - 140) * 0.001)
    const minGap = w.speed * gapFactor
    w.nextSpawnX = groupEnd + minGap + Math.random() * minGap * 1.1
  }

  // Drop obstacles that scrolled (or flew) off the left edge. Pigeons can
  // overtake ground obstacles, so spawn order is not exit order.
  w.obstacles = w.obstacles.filter((ob) => ob.x + ob.w > w.scrollX - 40)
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
    const oBottom = GROUND_Y - ob.yOff - 1
    const oTop = oBottom - ob.h + 2
    if (px < ox + ow && px + pw > ox && p.y > oTop && pTop < oBottom) {
      return true
    }
  }
  return false
}

const SPRITES: Record<ObstacleKind, Sprite> = {
  cone: CONE,
  hydrant: HYDRANT,
  trashcan: TRASHCAN,
  pigeon: PIGEON[0], // placeholder; pigeons pick a flap frame at draw time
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
    const sprite =
      ob.kind === 'pigeon' ? PIGEON[Math.floor(w.scrollX / 14) % 2] : SPRITES[ob.kind]
    ctx.drawImage(sprite.canvas, sx, GROUND_Y - ob.yOff - ob.h)
  }
}
