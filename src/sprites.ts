// sprites.ts - all pixel art lives here, drawn as text so it can be edited
// in an editor. Each character maps to a palette color, '.' is transparent.
// Sprites render once to offscreen canvases at startup; after that, drawing
// one is a single drawImage call.

export interface Sprite {
  canvas: HTMLCanvasElement
  w: number
  h: number
}

function makeSprite(rows: string[], palette: Record<string, string>): Sprite {
  const w = rows[0].length
  const h = rows.length
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const key = rows[y][x]
      if (key === '.') continue
      ctx.fillStyle = palette[key]
      ctx.fillRect(x, y, 1, 1)
    }
  }
  return { canvas, w, h }
}

// --- Skater ----------------------------------------------------------------
// H hair · S skin · T shirt · P pants · K shoes · B board · W wheels

const SKATER_PALETTE: Record<string, string> = {
  H: '#20d5c8',
  S: '#f0b088',
  T: '#ff4fa3',
  P: '#3b4a8c',
  K: '#f2f2f2',
  B: '#ffd84f',
  W: '#e8e8f0',
}

// Riding, upright.
const SKATER_STAND = makeSprite(
  [
    '......HHH.......',
    '.....HHHHH......',
    '.....HSSSH......',
    '.....HSSSS......',
    '......SSS.......',
    '......TTT.......',
    '....TTTTTTT.....',
    '...TTTTTTTTT....',
    '..TT.TTTTT.TT...',
    '..S..TTTTT..S...',
    '.....TTTTT......',
    '.....PPPPP......',
    '.....PPPPP......',
    '....PPP.PPP.....',
    '....PP...PP.....',
    '...PPP...PPP....',
    '...KK.....KK....',
    '..KKK.....KKK...',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '...WW......WW...',
    '...WW......WW...',
  ],
  SKATER_PALETTE,
)

// Riding, knees bent - alternating with STAND gives a pumping motion.
const SKATER_CROUCH = makeSprite(
  [
    '................',
    '......HHH.......',
    '.....HHHHH......',
    '.....HSSSH......',
    '.....HSSSS......',
    '......SSS.......',
    '....TTTTTTT.....',
    '...TTTTTTTTT....',
    '..TT.TTTTT.TT...',
    '..S..TTTTT..S...',
    '.....TTTTT......',
    '.....PPPPP......',
    '....PPPPPPP.....',
    '....PPP.PPP.....',
    '...PPP...PPP....',
    '...PP.....PP....',
    '...KK.....KK....',
    '..KKK.....KKK...',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '...WW......WW...',
    '...WW......WW...',
  ],
  SKATER_PALETTE,
)

// Airborne - knees tucked, arms up, board pulled tight to the feet.
export const SKATER_AIR = makeSprite(
  [
    '......HHH.......',
    '.....HHHHH......',
    '.....HSSSH......',
    '.....HSSSS......',
    '......SSS.......',
    '..S...TTT...S...',
    '..TT.TTTTT.TT...',
    '...TTTTTTTTT....',
    '....TTTTTTT.....',
    '.....TTTTT......',
    '.....PPPPP......',
    '....PPPPPPP.....',
    '....PPP.PPP.....',
    '....KK...KK.....',
    '...KKK...KKK....',
    '................',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '...WW......WW...',
    '...WW......WW...',
    '................',
    '................',
  ],
  SKATER_PALETTE,
)

export const SKATER_RIDE: Sprite[] = [SKATER_STAND, SKATER_CROUCH]

// Airborne body WITHOUT the board - used during tricks, when the board is
// drawn separately so it can spin.
export const SKATER_AIR_NOBOARD = makeSprite(
  [
    '......HHH.......',
    '.....HHHHH......',
    '.....HSSSH......',
    '.....HSSSS......',
    '......SSS.......',
    '..S...TTT...S...',
    '..TT.TTTTT.TT...',
    '...TTTTTTTTT....',
    '....TTTTTTT.....',
    '.....TTTTT......',
    '.....PPPPP......',
    '....PPPPPPP.....',
    '....PPP.PPP.....',
    '....KK...KK.....',
    '...KKK...KKK....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  SKATER_PALETTE,
)

// The board on its own, for the trick spin.
export const BOARD = makeSprite(
  [
    'BBBBBBBBBBBBBB',
    'BBBBBBBBBBBBBB',
    '..WW......WW..',
    '..WW......WW..',
  ],
  SKATER_PALETTE,
)

// --- Obstacles ---------------------------------------------------------------

export const CONE = makeSprite(
  [
    '....C....',
    '...CCC...',
    '...CCC...',
    '..WWWWW..',
    '..CCCCC..',
    '..CCCCC..',
    '.WWWWWWW.',
    '.CCCCCCC.',
    'CCCCCCCCC',
    'OOOOOOOOO',
  ],
  { C: '#ff7b39', W: '#fff3d8', O: '#c2481c' },
)

export const HYDRANT = makeSprite(
  [
    '...RRRR...',
    '..RRRRRR..',
    '...RRRR...',
    '.RRRRRRRR.',
    '...RRRR...',
    '..RRRRRR..',
    '.DRRRRRRD.',
    'DDRRRRRRDD',
    '..RRRRRR..',
    '..RRRRRR..',
    '..RRRRRR..',
    '..RRRRRR..',
    '.RRRRRRRR.',
    'DDDDDDDDDD',
  ],
  { R: '#e8433f', D: '#9c2321' },
)

// The pigeon flies at head height - pass under it by staying on the ground,
// or clear it with a well-timed full jump. Two flap frames.
const PIGEON_PALETTE: Record<string, string> = {
  G: '#c9c3d4',
  W: '#f2f2f2',
  O: '#ff9d3b',
  D: '#1a1226',
}

export const PIGEON: Sprite[] = [
  makeSprite(
    [
      '....GGG.....',
      '....GGGG....',
      '.....GGG....',
      '.GGGGGGGGG..',
      'ODGGGGGGGGGG',
      '.GGWWWWGG...',
      '............',
      '............',
    ],
    PIGEON_PALETTE,
  ),
  makeSprite(
    [
      '............',
      '............',
      '.GGGGGGGGG..',
      'ODGGGGGGGGGG',
      '.GGWWWWGG...',
      '....GGGG....',
      '....GGG.....',
      '.....GG.....',
    ],
    PIGEON_PALETTE,
  ),
]

export const TRASHCAN = makeSprite(
  [
    '.....DDD.....',
    '.DDDDDDDDDDD.',
    'DDDDDDDDDDDDD',
    '.GLLGLLGLLGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GLGGLGGLGGG.',
    '.GGGGGGGGGGG.',
    '.DDDDDDDDDDD.',
  ],
  { G: '#4f7d6d', L: '#6fa08c', D: '#2f5546' },
)
