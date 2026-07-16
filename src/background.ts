// background.ts - everything behind the street: banded sunset sky, the sun,
// stars, and two city-skyline silhouette layers that scroll at different
// speeds (parallax). Slower layers read as farther away; that depth trick
// is 90% of the Sega look.

import { VIEW_W } from './main'
import { GROUND_Y } from './player'

const HORIZON_Y = 126 // where the skyline meets the sidewalk band

// Genesis-style sunset: hard horizontal bands, no smooth gradients.
const SKY_BANDS: Array<[number, string]> = [
  [0, '#1a1035'],
  [28, '#2b1e4f'],
  [52, '#6f2a7d'],
  [74, '#c73e8e'],
  [94, '#ff7b4f'],
  [108, '#ffb347'],
]

// Fixed star positions in the dark upper bands (x, y).
const STARS: Array<[number, number]> = [
  [18, 8], [45, 21], [83, 5], [122, 14], [160, 30], [201, 9],
  [238, 24], [268, 6], [297, 17], [64, 38], [140, 44], [310, 40],
]

interface Building {
  x: number
  w: number
  h: number
  windows: boolean
}

// A skyline is a pre-rendered tile that repeats horizontally.
interface Skyline {
  canvas: HTMLCanvasElement
  parallax: number // fraction of world scroll this layer moves at
}

const TILE_W = 640

function makeSkyline(
  parallax: number,
  color: string,
  minH: number,
  maxH: number,
  windowColors: string[] | null,
): Skyline {
  const canvas = document.createElement('canvas')
  canvas.width = TILE_W
  canvas.height = HORIZON_Y
  const ctx = canvas.getContext('2d')!

  // Lay buildings until the tile is covered. A building that crosses the
  // right edge is drawn again shifted left by TILE_W so the tile repeats
  // without a visible seam.
  const buildings: Building[] = []
  let x = 0
  while (x < TILE_W) {
    const w = 18 + Math.floor(Math.random() * 22)
    const h = minH + Math.floor(Math.random() * (maxH - minH))
    buildings.push({ x, w, h, windows: windowColors !== null && Math.random() < 0.65 })
    x += w + 2 + Math.floor(Math.random() * 8)
  }

  for (const b of buildings) {
    for (const bx of [b.x, b.x - TILE_W]) {
      ctx.fillStyle = color
      ctx.fillRect(bx, HORIZON_Y - b.h, b.w, b.h)
      if (b.windows && windowColors) {
        // Sparse lit windows on a 4px grid.
        for (let wy = HORIZON_Y - b.h + 3; wy < HORIZON_Y - 4; wy += 5) {
          for (let wx = bx + 3; wx < bx + b.w - 3; wx += 4) {
            if (Math.random() < 0.2) {
              ctx.fillStyle = windowColors[Math.floor(Math.random() * windowColors.length)]
              ctx.fillRect(wx, wy, 2, 2)
            }
          }
        }
      }
    }
  }
  return { canvas, parallax }
}

const farSkyline = makeSkyline(0.15, '#3d2160', 16, 38, null)
const nearSkyline = makeSkyline(0.35, '#241640', 28, 56, ['#ffd84f', '#7de8e0'])

function drawSkyline(ctx: CanvasRenderingContext2D, sky: Skyline, scrollX: number): void {
  const offset = Math.floor(scrollX * sky.parallax) % TILE_W
  for (let x = -offset; x < VIEW_W; x += TILE_W) {
    ctx.drawImage(sky.canvas, x, 0)
  }
}

export function drawBackground(ctx: CanvasRenderingContext2D, scrollX: number): void {
  // Sky bands
  for (let i = 0; i < SKY_BANDS.length; i++) {
    const [y, color] = SKY_BANDS[i]
    const nextY = i + 1 < SKY_BANDS.length ? SKY_BANDS[i + 1][0] : HORIZON_Y
    ctx.fillStyle = color
    ctx.fillRect(0, y, VIEW_W, nextY - y)
  }

  ctx.fillStyle = '#fff3d8'
  for (const [sx, sy] of STARS) ctx.fillRect(sx, sy, 1, 1)

  // The sun: a big disc hanging in the sky with horizontal slices cut out
  // of its lower half, the trademark of every 16-bit sunset.
  const sunX = 236
  const sunY = 64
  const sunR = 26
  ctx.fillStyle = '#ffd84f'
  for (let dy = -sunR; dy <= sunR; dy++) {
    const sy = sunY + dy
    // Slices get thicker toward the bottom of the disc.
    if (dy > 12 && (sy & 3) < 2) continue
    if (dy > 2 && dy <= 12 && (sy & 3) < 1) continue
    const half = Math.floor(Math.sqrt(sunR * sunR - dy * dy))
    ctx.fillRect(sunX - half, sy, half * 2, 1)
  }

  drawSkyline(ctx, farSkyline, scrollX)
  drawSkyline(ctx, nearSkyline, scrollX)

  // Sidewalk band between skyline and street, with pavement joints that
  // scroll a touch slower than the street itself.
  ctx.fillStyle = '#55506b'
  ctx.fillRect(0, HORIZON_Y, VIEW_W, GROUND_Y - HORIZON_Y)
  ctx.fillStyle = '#443f58'
  ctx.fillRect(0, HORIZON_Y, VIEW_W, 2)
  const JOINT_SPACING = 34
  const jointOffset = -(Math.floor(scrollX * 0.8) % JOINT_SPACING)
  for (let x = jointOffset; x < VIEW_W; x += JOINT_SPACING) {
    ctx.fillRect(x, HORIZON_Y + 2, 1, GROUND_Y - HORIZON_Y - 2)
  }
}
