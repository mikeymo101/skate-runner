# Skate Runner

A **Sega Genesis style endless skateboarding game** for the browser. Skate right forever, jump the street junk, chase your high score.

Built with **Vite + TypeScript + a raw HTML canvas**. No game engine, no framework. Every line of game logic is in this repo and readable.

## Play it

**Tap, click, Space, or Up Arrow** to jump. Quick tap = short hop, hold = full jump.

**Tap again while airborne to throw a trick** (+50 if it completes). Land before the spin finishes and you **bail**. Risk it for the biscuit. Works on phones too.

## Run it locally

From the project folder:

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

Other commands:

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check + production build to `dist/` |
| `npm run preview` | Serve the production build locally |

## Why this exists

First game project, built to learn how games actually work under the hood. Each file owns exactly one game-dev concept:

| File | Concept |
|---|---|
| `src/main.ts` | **The game loop.** Fixed-timestep updates, input handling, game states (title / playing / dead) |
| `src/player.ts` | **Physics.** Gravity, jump impulse, variable jump height |
| `src/world.ts` | **The world.** Scroll speed, obstacle spawning, collision detection |
| `src/sprites.ts` | **Pixel art as code.** Every sprite is a text grid mapped to a palette. Edit the strings, refresh, see the change |
| `src/background.ts` | **Parallax.** Banded sunset sky, scanline sun, two skyline layers scrolling at different speeds |
| `src/hud.ts` | **UI.** A hand-drawn 3x5 bitmap font, score, title and game-over screens |

The game renders at 320x180 (Genesis territory) and integer-scales up with `image-rendering: pixelated`, which is where the chunky look comes from.

## Version history

- **v1** (2026-07-16): core loop shipped. Jump, dodge, score, restart.
- **v2.1** (2026-07-16): trick system with bail risk, steeper difficulty curve, paired obstacles, proper mobile scaling.

## Parking lot

Not built yet on purpose: grinds/rails, sound (chiptune via Web Audio), crouch/duck obstacles, power-ups, character select, leaderboards.
