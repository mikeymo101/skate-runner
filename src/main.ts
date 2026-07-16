// main.ts — owns the canvas, the input, and the game loop.
// Everything else (player physics, world scrolling) gets called from here.

import { createPlayer, updatePlayer, drawPlayer } from './player'
import { collides, createWorld, updateWorld, drawWorld } from './world'
import { drawGameOver, drawScore } from './hud'

// The game renders to a tiny 320x180 "virtual screen" (Sega Genesis territory),
// then the browser scales it up. All game math happens in these coordinates.
export const VIEW_W = 320
export const VIEW_H = 180

const canvas = document.getElementById('game') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
ctx.imageSmoothingEnabled = false

// Scale the canvas up by whole numbers only — fractional scaling makes
// pixel art shimmer.
function fitCanvas(): void {
  const scale = Math.max(
    1,
    Math.floor(Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H)),
  )
  canvas.style.width = `${VIEW_W * scale}px`
  canvas.style.height = `${VIEW_H * scale}px`
}
window.addEventListener('resize', fitCanvas)
fitCanvas()

// --- Input ---------------------------------------------------------------
// "pressed" fires once per key-down (queued so the fixed-step update never
// misses a tap that lands between ticks). "held" is the live state.
export interface Input {
  jumpPressed: boolean
  jumpHeld: boolean
}

const input: Input = { jumpPressed: false, jumpHeld: false }

function pressJump(): void {
  if (!input.jumpHeld) input.jumpPressed = true
  input.jumpHeld = true
}
function releaseJump(): void {
  input.jumpHeld = false
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') {
    e.preventDefault()
    if (!e.repeat) pressJump()
  }
})
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space' || e.code === 'ArrowUp') releaseJump()
})
window.addEventListener('pointerdown', pressJump)
window.addEventListener('pointerup', releaseJump)

// --- Game state ----------------------------------------------------------

type GameState = 'playing' | 'dead'

let state: GameState = 'playing'
let player = createPlayer()
let world = createWorld()
let deadTimer = 0 // brief lockout so a crash-frame tap doesn't insta-restart

function score(): number {
  return Math.floor(world.scrollX / 10)
}

function restart(): void {
  player = createPlayer()
  world = createWorld()
  state = 'playing'
}

function update(dt: number): void {
  if (state === 'playing') {
    updateWorld(world, dt)
    updatePlayer(player, input, dt)
    if (collides(world, player)) {
      state = 'dead'
      deadTimer = 0
    }
  } else {
    deadTimer += dt
    if (input.jumpPressed && deadTimer > 0.4) restart()
  }
  input.jumpPressed = false // consumed this tick
}

function render(): void {
  drawWorld(ctx, world)
  drawPlayer(ctx, player)
  drawScore(ctx, score())
  if (state === 'dead') drawGameOver(ctx, score())
}

// --- Fixed-timestep loop -------------------------------------------------
// Physics always steps in exact 1/60s ticks no matter the display's refresh
// rate, so the game feels identical on a 60Hz laptop and a 120Hz phone.

const STEP = 1 / 60
let last = performance.now()
let accumulator = 0

function frame(now: number): void {
  // Cap the gap so a backgrounded tab doesn't fast-forward the game.
  accumulator += Math.min((now - last) / 1000, 0.25)
  last = now
  while (accumulator >= STEP) {
    update(STEP)
    accumulator -= STEP
  }
  render()
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
