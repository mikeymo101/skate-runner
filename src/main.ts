// main.ts - owns the canvas, the input, and the game loop.
// Everything else (player physics, world scrolling) gets called from here.

import { createPlayer, updatePlayer, drawPlayer } from './player'
import { collides, createWorld, updateWorld, drawWorld } from './world'
import { drawGameOver, drawPopups, drawScore, drawTitle, updatePopups, type Popup } from './hud'

// The game renders to a tiny 320x180 "virtual screen" (Sega Genesis territory),
// then the browser scales it up. All game math happens in these coordinates.
export const VIEW_W = 320
export const VIEW_H = 180

const canvas = document.getElementById('game') as HTMLCanvasElement
const ctx = canvas.getContext('2d')!
ctx.imageSmoothingEnabled = false

// Desktop: scale up by whole numbers only (fractional scaling makes pixel
// art shimmer). Phones: a whole-number scale would leave the game tiny, so
// there we fill the screen and accept slight shimmer as the price.
function fitCanvas(): void {
  const raw = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H)
  const scale = raw >= 2 ? Math.floor(raw) : raw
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

type GameState = 'title' | 'playing' | 'dead'

const BEST_KEY = 'skate-runner-best'

let state: GameState = 'title'
let player = createPlayer()
let world = createWorld()
let deadTimer = 0 // brief lockout so a crash-frame tap doesn't insta-restart
let best = Number(localStorage.getItem(BEST_KEY)) || 0
let newBest = false
let bailed = false
let trickPoints = 0
const popups: Popup[] = []

const TRICK_VALUE = 50
const TRICK_NAMES = ['KICKFLIP', 'HEELFLIP', 'POP SHUVIT', '360 FLIP']

function score(): number {
  return Math.floor(world.scrollX / 10) + trickPoints
}

function restart(): void {
  player = createPlayer()
  world = createWorld()
  newBest = false
  bailed = false
  trickPoints = 0
  popups.length = 0
  state = 'playing'
}

function update(dt: number): void {
  if (state === 'title') {
    // The city scrolls behind the title; pushing the spawn point along
    // keeps the street empty until the run actually starts.
    updateWorld(world, dt)
    world.nextSpawnX = world.scrollX + VIEW_W * 2
    player.animTime += dt
    if (input.jumpPressed) restart()
  } else if (state === 'playing') {
    updateWorld(world, dt)
    const event = updatePlayer(player, input, dt)
    updatePopups(popups, dt)

    if (event === 'trick') {
      trickPoints += TRICK_VALUE
      popups.push({
        text: `${TRICK_NAMES[Math.floor(Math.random() * TRICK_NAMES.length)]} +${TRICK_VALUE}`,
        x: player.x - 8,
        y: player.y - player.h - 10,
        t: 0,
      })
    }

    if (event === 'bail' || collides(world, player)) {
      state = 'dead'
      deadTimer = 0
      bailed = event === 'bail'
      if (score() > best) {
        best = score()
        newBest = true
        localStorage.setItem(BEST_KEY, String(best))
      }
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
  if (state === 'title') {
    drawTitle(ctx, best)
  } else {
    drawPopups(ctx, popups)
    drawScore(ctx, score(), best)
    if (state === 'dead') drawGameOver(ctx, score(), best, newBest, bailed)
  }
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
