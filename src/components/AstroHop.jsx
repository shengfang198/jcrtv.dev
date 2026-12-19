import { useCallback, useEffect, useRef, useState } from 'react'
import { drawLava, drawMarsGround, drawMarsSky } from './marsScene.js'

// A small pixel runner on Mars. The astronaut sprints forward on its own; a
// click, a tap or Space jumps. Land on enemies, collect stars, stay out of the
// lava, and grab power-ups. The further the run goes, the harder it gets:
// squids, spiders, caterpillars, spiky crystal crabs and scorpions crawl in,
// and new power-ups turn up.
const HEIGHT = 256
const PX = 3 // screen px per art pixel
const TILE = 24
const GROUND_Y = HEIGHT - 2 * TILE // the lowest ground
const TIERS = [GROUND_Y, GROUND_Y - TILE, GROUND_Y - 2 * TILE] // the heights the ground steps between
const LAVA_Y = HEIGHT - 18 // the top of the lava in the pits
const HARD_AT = 7000 // px into the run where it is as hard as it gets
const GRAVITY = 2100
const JUMP_SPEED = 660
const STOMP_BOUNCE = 440
const LAVA_BOUNCE = 820 // how hard the shield throws the astronaut back out of the lava
const RUN_SPEED = 250 // always a sprint
const CAMERA_LEAD = 0.3 // the camera keeps the astronaut this far across the screen
// The camera rises only to keep this much room above the astronaut's head, so
// it stays still on ordinary jumps (whose top is at least 15px clear) and moves
// only for higher ones, such as double jumps.
const CAMERA_TOP = 8
const SKY_LIMIT = -200 // the highest the astronaut can go
const START_X = 72
const COYOTE = 0.09 // a jump still counts this long after running off a ledge
const JUMP_BUFFER = 0.12 // a click this long before landing jumps on landing
const HERO_W = 22
const HERO_H = 42
const STAR_SIZE = 27
const STAR_POINTS = 10
const FLOAT_Y = TIERS[2] - 60 // where the astronaut's feet hover while floating
const FLOAT_LIFT = 260 // a click while floating rises this fast, to dodge
const FLOAT_GRACE = 2 // a float that runs out over a pit lasts up to this much longer
const DOUBLE_JUMP_WAIT = 2 // seconds the double jump takes to recharge
const DOUBLE_JUMP_SPEED = JUMP_SPEED * 0.8
const LANDING_SOON = 30 // a click this close above the ground waits to jump on landing
const MAGNET_RANGE = 220
const SAFE_TIME = 1 // seconds the astronaut blinks, unhurt, after the shield breaks
const POWER_WARNING = 0.8 // power-ups blink for this long before they end
const GIANT_SCALE = 2 // how many times taller the astronaut grows
const GIANT_GROW = 0.25 // seconds it takes to grow, and to shrink back
const GIANT_STEP = 0.24 // seconds between the giant's thudding steps
const SHOT_EVERY = 0.3 // seconds between blaster shots
const SHOT_SPEED = 760
const SHOT_LIFE = 0.75 // seconds a shot flies before it fizzles out
const SHOT_W = 15
const LAVA_GRACE = 3 // lava boots that run out over a pit last up to this much longer
const HIGH_SCORE_KEY = 'astro-hop-best'

// w, h: the hitbox. from: how far into the run (px) it starts to turn up.
// stomp: whether landing on it defeats it. points: for defeating it.
// speed: how fast it crawls at first; faster: how much quicker once the run is hardest.
const ENEMIES = {
  jelly: { w: 30, h: 21, from: 0, stomp: true, points: 5, color: '#8338ec', speed: 30, faster: 26 },
  alien: { w: 24, h: 30, from: 0, stomp: true, points: 5, color: '#82e460', speed: 38, faster: 34 },
  squid: { w: 27, h: 24, from: 1200, stomp: true, points: 10, color: '#ff5d8f', speed: 32, faster: 26 },
  spider: { w: 33, h: 18, from: 2200, stomp: true, points: 10, color: '#b388ff', speed: 52, faster: 40 },
  caterpillar: { w: 42, h: 15, from: 3000, stomp: true, points: 10, color: '#2ec4b6', speed: 26, faster: 20 },
  crab: { w: 30, h: 18, from: 4200, stomp: false, points: 10, color: '#c86bff', speed: 55, faster: 40 },
  scorpion: { w: 36, h: 21, from: 5200, stomp: true, points: 15, color: '#ffb703', speed: 40, faster: 30 }
}

// time: seconds it lasts. from: how far into the run (px) it starts to turn up.
// New kinds turn up in this order.
const POWERS = {
  burger: { time: 3, from: 0, label: 'SMASH!', color: '#ffd23f', glow: '255,210,63' },
  giant: { time: 5, from: 1500, label: 'GIANT!', color: '#06d6a0', glow: '6,214,160' },
  blaster: { time: 5, from: 2200, label: 'BLASTER!', color: '#ff3df0', glow: '255,61,240' },
  magnet: { time: 6, from: 2800, label: 'MAGNET!', color: '#ff4d6d', glow: '255,77,109' },
  boots: { time: 7, from: 3400, label: 'LAVA WALK!', color: '#ff8c42', glow: '255,140,66' },
  jetpack: { time: 3, from: 4000, label: 'FLOAT!', color: '#ffb703', glow: '255,183,3' },
  shield: { time: 8, from: 4800, label: 'SHIELD!', color: '#3ef0ff', glow: '62,240,255' }
}

// The astronaut's sprite sheet: 48px frames, one animation per row.
const FRAME = 48
const ASTRONAUT_SHEET = '/games/astro-hop/astronaut.png'
const ANIMATIONS = {
  idle: { right: 0, left: 5, frames: 4, fps: 4 },
  walk: { right: 1, left: 6, frames: 8, fps: 10 },
  run: { right: 2, left: 7, frames: 6, fps: 12 },
  sprint: { right: 3, left: 8, frames: 6, fps: 16 },
  jump: { right: 4, left: 9, frames: 6 }
}
// Inside a frame: the row under the astronaut's feet, and the middle of its body.
const ASTRONAUT_FEET = 47
const FRAME_MID = 24

const STAR = [
  '....Y....',
  '....Y....',
  '...YwY...',
  'YYYYwYYYy',
  '.YYYYYYy.',
  '..YYYYy..',
  '..YYyYy..',
  '.YYy.yYy.',
  '.Yy...yy.'
]
const STAR_COLORS = { Y: '#ffd23f', y: '#e8930c', w: '#fffbe6' }

const ITEM_ART = {
  burger: [
    '...BBBBB...',
    '.BBsBBBsBB.',
    'BBBBBBBBsBB',
    'bbbbbbbbbbb',
    'gGgGgGgGgGg',
    'ccccccccccc',
    'mmmmmmmmmmm',
    'BBBBBBBBBBB',
    '.bbbbbbbbb.'
  ],
  magnet: [
    'SSs...sSS',
    'SSs...sSS',
    'RRr...rRR',
    'RRr...rRR',
    'RRr...rRR',
    'RRRr.rRRR',
    '.RRRRRRR.',
    '..rrrrr..'
  ],
  jetpack: [
    '.sSs.sSs.',
    'sSSsssSSs',
    'sSSsosSSs',
    'sSSsosSSs',
    'sSSsssSSs',
    'sSSs.sSSs',
    '.dd...dd.',
    '.yo...oy.',
    '..o...o..'
  ],
  shield: [
    '..ccccc..',
    '.cwwCCCc.',
    'cwwCCCCCc',
    'cwCCCCCCc',
    'cCCCCCCCc',
    'cCCCCCCbc',
    'cCCCCCbbc',
    '.cCCbbbc.',
    '..ccccc..'
  ],
  // a bubbling growth potion
  giant: [
    '...ccc...',
    '...ccc...',
    '...gGg...',
    '..gGwGg..',
    '.gLLLLLg.',
    'gLwLLlLLg',
    'gLwLLLLlg',
    'gLLlLLLLg',
    '.gLLLLlg.',
    '..ggggg..'
  ],
  // a ray gun, pointing ahead
  blaster: [
    '.ssss......',
    'sSSSSsppp..',
    'sSwSSSSSPPp',
    'sSSSSsppp..',
    '.ssDDs.....',
    '...DDd.....',
    '...DDd.....',
    '....dd.....'
  ],
  // a moon boot with a glowing heat-proof sole
  boots: [
    '.sSSs....',
    '.sSwSs...',
    '.sSSSs...',
    '.sSSSs...',
    '.sSSSSSs.',
    '.sSSSSSSs',
    '.ddddddds',
    'ooooooooo',
    '.y.o.y.o.'
  ]
}
const ITEM_COLORS = {
  burger: { B: '#e8973f', b: '#b5651d', s: '#fff1c9', g: '#3fae3a', G: '#8fe06a', c: '#ffc233', m: '#6b3519' },
  magnet: { S: '#eef3f8', s: '#9aa6b5', R: '#ff4d6d', r: '#b5172f' },
  jetpack: { S: '#e6edf5', s: '#8a96a8', o: '#ff7a1a', y: '#ffd23f', d: '#4b5566' },
  shield: { c: '#3ef0ff', C: '#a8f8ff', w: '#ffffff', b: '#5fd3e6' },
  giant: { c: '#b5651d', g: '#7fc8d6', G: '#d8f6fb', w: '#ffffff', L: '#06d6a0', l: '#048a67' },
  blaster: { s: '#8a96a8', S: '#e6edf5', w: '#ffffff', p: '#c41fb5', P: '#ff3df0', D: '#7a3df0', d: '#4b1fa0' },
  boots: { s: '#8a96a8', S: '#e6edf5', w: '#ffffff', d: '#4b5566', o: '#ff7a1a', y: '#ffd23f' }
}
const itemSize = (kind) => [ITEM_ART[kind][0].length * PX, ITEM_ART[kind].length * PX]

// The double jump's badge in the corner: bright when ready, grey while it recharges.
const DOUBLE_ICON = [
  '....G....',
  '...GGG...',
  '..GGgGG..',
  '.GGg.gGG.',
  'GGg...gGG',
  '....G....',
  '...GGG...',
  '..GGgGG..',
  '.GGg.gGG.',
  'GGg...gGG'
]
const DOUBLE_READY = { G: '#7dff6b', g: '#2fae3a' }
const DOUBLE_WAIT = { G: '#6b6f7a', g: '#3a3d45' }

const JELLY = {
  stand: [
    '...ssss...',
    '..sSSSSs..',
    '.sSwSSwSs.',
    '.sSkSSkSs.',
    'sSSSSSSSSs',
    'sSSSSSSSSs',
    'ssssssssss'
  ],
  squash: [
    '..........',
    '...ssss...',
    '.ssSSSSss.',
    'sSSwSSwSSs',
    'sSSkSSkSSs',
    'sSSSSSSSSs',
    'ssssssssss'
  ],
  flat: [
    '..........',
    '..........',
    '..........',
    '..........',
    '.ssssssss.',
    'sSSSSSSSSs',
    'ssssssssss'
  ]
}
const JELLY_COLORS = { S: '#8338ec', s: '#5a1fb0', w: '#ffffff', k: '#040404' }
// While the astronaut is smashing, the jellies turn pale and blue.
const SCARED_COLORS = { S: '#8fd8ff', s: '#3a86ff', w: '#ffffff', k: '#0d2b6b' }

// The crawlers: two frames each, drawn facing left and turned around to walk right.
const CRAB = [
  '...c....c...',
  '..cCc..cCc..',
  '.cCCCccCCCc.',
  '.rrrrrrrrrr.',
  'rRkkRRRRkkRr',
  'rRRRRRRRRRRr',
  '.l.l....l.l.'
]
const CRAWLERS = {
  // A Mars squid that shoves itself along on its tentacles, and squirts ink when stomped.
  squid: {
    frames: [
      [
        '.....m.....',
        '....mMm....',
        '...mMsMm...',
        '..mMMMMMm..',
        '..mMsMMMm..',
        '.mMMMMMMMm.',
        '.mwkMMMwkm.',
        '..mMMMMMm..',
        '.t.tTtTt.t.',
        't..t.t.t..t'
      ],
      [
        '...........',
        '.....m.....',
        '....mMm....',
        '...mMsMm...',
        '..mMMMMMm..',
        '.mMsMMMMMm.',
        '.mwkMMMwkm.',
        '.mMMMMMMMm.',
        'tTtTtTtTtTt',
        't.........t'
      ]
    ],
    colors: { m: '#a4136a', M: '#ff5d8f', s: '#ffb3c6', w: '#ffffff', k: '#1a0010', t: '#a4136a', T: '#ff5d8f' }
  },
  // A cave spider that darts, then freezes.
  spider: {
    frames: [
      [
        'L.L.......L.L',
        '.L.L.aaa.L.L.',
        '..LLaAAAaLL..',
        'LLLLaAsAaLLLL',
        '..LLaAAAaLL..',
        '.L.LhrhrhL.L.',
        'L..L.hhh.L..L'
      ],
      [
        '.L.L.....L.L.',
        'L..L.aaa.L..L',
        '..LLaAAAaLL..',
        'LLLLaAsAaLLLL',
        '..LLaAAAaLL..',
        'L..LhrhrhL..L',
        '.L.L.hhh.L.L.'
      ]
    ],
    colors: { a: '#5a189a', A: '#9d4edd', s: '#ffd23f', L: '#c77dff', h: '#7b2cbf', r: '#ff3b3b' }
  },
  // A caterpillar that inches along: stretched out, then humped up.
  caterpillar: {
    frames: [
      [
        '.y.y............',
        '..y.y...........',
        '.HHHH.bb.bb.bb..',
        'HHwkHbBBbBBbBBb.',
        'HHHHHBSBBSBBSBBb',
        '.HHhbBBbBBbBBBbb',
        '..l..l..l..l.l..'
      ],
      [
        '.y.y.....bb.....',
        '..y.y...bBBb....',
        '.HHHH..bBSBBb...',
        'HHwkH.bBb..bBbb.',
        'HHHHHbBb....BSBb',
        '.HHhbBb......Bbb',
        '..l..l.......l..'
      ]
    ],
    colors: { y: '#ffd23f', H: '#ff9f1c', h: '#c8650a', w: '#ffffff', k: '#040404', b: '#1a7f76', B: '#2ec4b6', S: '#ffd23f', l: '#3d2b1f' }
  },
  // A rock crab with crystal spikes on its back: landing on it hurts.
  crab: {
    frames: [CRAB, [...CRAB.slice(0, 6), '..l.l..l.l..']],
    colors: { c: '#b04dff', C: '#f0c2ff', r: '#4a2232', R: '#8a3d5c', k: '#ffe066', l: '#2a1018' }
  },
  // A scorpion with its stinger raised; it charges when the astronaut comes close.
  scorpion: {
    frames: [
      [
        '.......tTTt...',
        '......TTttTT..',
        '......s....TT.',
        '.....ss.....Tt',
        '............Tt',
        'Cc..........Tt',
        '.CcbBBBBBBBTT.',
        '.cBBbBBbBBbBb.',
        '..bkBBBBBBBb..',
        '..l.l.l.l.l...'
      ],
      [
        '.......tTTt...',
        '......TTttTT..',
        '......s....TT.',
        '.....ss.....Tt',
        '............Tt',
        '.Cc.........Tt',
        'CcbbBBBBBBBTT.',
        '.cBBbBBbBBbBb.',
        '..bkBBBBBBBb..',
        '...l.l.l.l.l..'
      ]
    ],
    colors: { T: '#ffb703', t: '#b86e00', s: '#ff3b0a', c: '#b86e00', C: '#ffd23f', B: '#ffb703', b: '#b86e00', k: '#040404', l: '#5a3200' }
  }
}

// A little green alien in a purple suit. It waddles,
// swinging its arms and legs out, and goes flat when stomped.
const ALIEN_HEAD = [
  '..y....y..',
  '...g..g...',
  '..gggggg..',
  '.gGGGGGGg.',
  'gGGwGGwGGg',
  'gGGkGGkGGg',
  'gGGGGGGGGg',
  '.gGGmmGGg.',
  '..gggggg..'
]
const ALIEN = {
  walk: [...ALIEN_HEAD, '.GpPPPPpG.', '..pPPPPp..', '..gg..gg..'],
  step: [...ALIEN_HEAD, 'G.pPPPPp.G', '..pPPPPp..', '.gg....gg.'],
  flat: [
    ...Array(7).fill('..........'),
    '.y......y.',
    '..g....g..',
    '.gggggggg.',
    'gGkkGGkkGg',
    'GpPPPPPPpG'
  ]
}
const ALIEN_COLORS = { y: '#ffd23f', g: '#2f8f2f', G: '#82e460', w: '#ffffff', k: '#040404', m: '#1a4d1a', p: '#5a1fb0', P: '#8338ec' }
const ALIEN_SCARED = { y: '#ffffff', g: '#3a86ff', G: '#8fd8ff', w: '#ffffff', k: '#0d2b6b', m: '#0d2b6b', p: '#2a5cc0', P: '#5aa0e0' }

function readHighScore() {
  try {
    const saved = Number(window.localStorage.getItem(HIGH_SCORE_KEY))
    return Number.isFinite(saved) && saved > 0 ? Math.floor(saved) : 0
  } catch {
    return 0
  }
}

// Scores show as four digits, arcade style, so the line never changes width.
const fourDigits = (score) => String(score).padStart(4, '0')

function writeHighScore(score) {
  try {
    window.localStorage.setItem(HIGH_SCORE_KEY, String(score))
  } catch {
    /* ignore private mode */
  }
}

function makeSprite(rows, colors) {
  const canvas = document.createElement('canvas')
  canvas.width = rows[0].length
  canvas.height = rows.length
  const ctx = canvas.getContext('2d')
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === '.') continue
      ctx.fillStyle = colors[row[x]]
      ctx.fillRect(x, y, 1, 1)
    }
  })
  return canvas
}

const makeJelly = (colors) => ({
  stand: makeSprite(JELLY.stand, colors),
  squash: makeSprite(JELLY.squash, colors),
  flat: makeSprite(JELLY.flat, colors)
})

const makeAlien = (colors) => ({
  walk: [makeSprite(ALIEN.walk, colors), makeSprite(ALIEN.step, colors)],
  flat: makeSprite(ALIEN.flat, colors)
})

// A copy of a sprite in one flat colour, laid over a character to make it glow.
function silhouette(image, color) {
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return canvas
}

// How an enemy moves right now: pace scales its speed, frame picks its art,
// and lift raises it off the ground.
function pose(enemy, time) {
  const beat = (rate) => (time * rate + enemy.seed) % 1
  const legs = (rate) => Math.floor(time * rate + enemy.seed * 10) % 2
  switch (enemy.kind) {
    case 'jelly': {
      // Hops along: up in the air for part of each beat, then squashed flat on landing.
      const phase = beat(1.8)
      const up = phase < 0.45
      return { pace: up ? 1.8 : 0.15, lift: up ? Math.sin((phase / 0.45) * Math.PI) * 12 : 0, frame: !up && phase < 0.62 ? 1 : 0 }
    }
    case 'alien':
      // waddles faster the quicker it walks
      return { pace: 1, lift: 0, frame: legs(4 + enemy.speed / 12) }
    case 'squid': {
      const push = beat(1.5) < 0.3
      return { pace: push ? 2.6 : 0.35, lift: 0, frame: push ? 1 : 0 }
    }
    case 'spider': {
      const dart = beat(0.8) < 0.55
      return { pace: dart ? 1.7 : 0, lift: 0, frame: dart ? legs(14) : 0 }
    }
    case 'caterpillar': {
      const stretch = beat(1.3) < 0.5
      return { pace: stretch ? 1.7 : 0.25, lift: 0, frame: stretch ? 0 : 1 }
    }
    case 'scorpion':
      return { pace: enemy.charging ? 2.4 : 1, lift: 0, frame: legs(enemy.charging ? 16 : 8) }
    default:
      return { pace: 1, lift: 0, frame: legs(10) }
  }
}

// Where an enemy's hitbox is right now.
function enemyBox(enemy, time) {
  const { w, h } = ENEMIES[enemy.kind]
  return { x: enemy.x, y: enemy.top - h - pose(enemy, time).lift, w, h }
}

// The next power-up: each new kind the first time it is allowed, then any of them at random.
function pickPower(game, x) {
  const open = Object.keys(POWERS).filter((kind) => x >= POWERS[kind].from)
  const fresh = open.find((kind) => !game.seen.includes(kind))
  if (fresh) {
    game.seen.push(fresh)
    return fresh
  }
  return open[Math.floor(Math.random() * open.length)]
}

// Lays out ground, pits, platforms, stars, power-ups and enemies ahead of the camera.
function extend(game, upTo) {
  while (game.end < upTo) {
    const level = Math.min(1, game.end / HARD_AT)
    const last = game.grounds[game.grounds.length - 1]
    const gap = Math.random() < 0.4 + level * 0.3 ? TILE * (2 + Math.floor(Math.random() * (2 + level * 2))) : 0
    // Across a pit the ground may change by one step or stay level; without a
    // pit it always steps up or down, so there is a wall to jump.
    let tier
    if (gap) tier = Math.max(0, Math.min(2, game.tier + Math.floor(Math.random() * 3) - 1))
    else if (game.tier === 1) tier = Math.random() < 0.5 ? 0 : 2
    else tier = 1
    const top = TIERS[tier]
    const x = game.end + gap
    const w = TILE * (4 + Math.floor(Math.random() * 10))
    const ground = { x, w, top, leftTop: gap ? null : last.top, rightTop: null }
    if (!gap) last.rightTop = top
    game.grounds.push(ground)
    game.tier = tier

    if (gap && Math.random() < 0.6) {
      game.stars.push({ x: game.end + gap / 2 - STAR_SIZE / 2, y: Math.min(last.top, top) - 96 })
    }

    let platform = null
    if (w >= TILE * 8 && Math.random() < 0.45) {
      const tiles = 3 + Math.floor(Math.random() * 2)
      const px = x + TILE * (1 + Math.floor(Math.random() * Math.max(1, w / TILE - tiles - 2)))
      platform = { x: px, y: top - (Math.random() < 0.5 ? 64 : 88), w: tiles * TILE }
      game.platforms.push(platform)
      for (let i = 1; i < tiles; i += 1) game.stars.push({ x: px + TILE * i - STAR_SIZE / 2, y: platform.y - 33 })
    }
    if (!platform && x >= game.nextPower && w >= TILE * 5) {
      game.items.push({ kind: pickPower(game, x), x: x + w * 0.3, y: top - 66 })
      game.nextPower = x + 900 + Math.random() * 700
    } else if (!platform && Math.random() < 0.35) {
      for (let i = -1; i <= 1; i += 1) game.stars.push({ x: x + w / 2 + i * 33 - STAR_SIZE / 2, y: top - 48 })
    }

    // Enemies crawl back and forth on the ground; the further the run, the more
    // kinds turn up. A wide stretch further on can hold two, each pacing its own half.
    if (w >= TILE * 7 && Math.random() < 0.3 + level * 0.45) {
      const kinds = Object.keys(ENEMIES).filter((kind) => x >= ENEMIES[kind].from)
      const count = w >= TILE * 11 && x >= 3000 && Math.random() < 0.25 + level * 0.35 ? 2 : 1
      const lane = (w - 2 * TILE) / count
      for (let i = 0; i < count; i += 1) {
        const kind = kinds[Math.floor(Math.random() * kinds.length)]
        const minX = x + TILE + lane * i
        const maxX = Math.max(minX, minX + lane - ENEMIES[kind].w)
        const speed = ENEMIES[kind].speed + level * ENEMIES[kind].faster
        game.enemies.push({ kind, x: maxX, minX, maxX, top, dir: -1, speed, seed: Math.random(), dead: 0, fly: null, charging: false })
      }
    }

    game.end = x + w
  }
}

function createGame(width) {
  const start = { x: -TILE * 4, w: TILE * 40, top: GROUND_Y, leftTop: null, rightTop: null }
  const game = {
    hero: { x: START_X, y: GROUND_Y - HERO_H, vx: 0, vy: 0, onGround: true, coyote: 0, buffer: 0, facing: 1, maxX: START_X },
    camX: 0,
    camY: 0,
    grounds: [start],
    platforms: [],
    stars: [],
    items: [],
    enemies: [],
    particles: [],
    end: start.x + start.w,
    tier: 0,
    nextPower: 1000,
    seen: [],
    powers: Object.fromEntries(Object.keys(POWERS).map((kind) => [kind, 0])),
    floating: false,
    floatGrace: 0,
    lavaWalk: false,
    lavaGrace: 0,
    scale: 1, // how big the astronaut is: up to GIANT_SCALE as a giant
    giantStep: 0, // seconds until the giant's next thudding step
    shots: [],
    shotWait: 0, // seconds until the blaster fires again
    shake: 0, // px the screen shakes by
    doubleWait: 0, // seconds until the double jump is ready again
    safe: 0,
    points: 0,
    time: 0,
    over: null
  }
  extend(game, width + 600)
  return game
}

function scoreOf(game) {
  const distance = Math.max(0, Math.floor((game.hero.maxX - START_X) / TILE))
  return distance + game.points
}

const overlaps = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by

function burst(game, x, y, count, colors, speed, { gravity = 900, life = 0.5, size = PX } = {}) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const v = speed * (0.4 + Math.random() * 0.6)
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v - speed * 0.3,
      gravity,
      life: 1,
      span: life * (0.6 + Math.random() * 0.4),
      color: colors[i % colors.length],
      size
    })
  }
}

function popText(game, x, y, text, color) {
  game.particles.push({ x, y, vx: 0, vy: -50, gravity: 0, life: 1, span: 0.8, color, text })
}

function stepParticles(game, dt) {
  for (const p of game.particles) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += p.gravity * dt
    p.life -= dt / p.span
  }
  game.particles = game.particles.filter((p) => p.life > 0)
}

// The shield takes one hit (even from the lava) and breaks. Returns whether it did.
function shieldSave(game, x, y) {
  if (game.powers.shield <= 0) return false
  game.powers.shield = 0
  game.safe = SAFE_TIME
  burst(game, x, y, 18, ['#3ef0ff', '#ffffff', '#a8f8ff'], 260, { gravity: 300, life: 0.6 })
  popText(game, x, y - 40, 'SAVED!', '#3ef0ff')
  return true
}

// Sends an enemy spinning off the screen.
function knock(game, enemy, box) {
  const kind = ENEMIES[enemy.kind]
  const middle = box.x + box.w / 2
  const away = middle > game.hero.x + HERO_W / 2 ? 1 : -1
  enemy.fly = { vx: away * 170, vy: -480, y: box.y + box.h, rot: 0, spin: away * 12 }
  game.points += kind.points
  burst(game, middle, box.y + box.h / 2, 14, [kind.color, '#ffffff', '#ffd23f'], 260, { gravity: 500 })
  popText(game, middle, box.y - 6, `+${kind.points}`, '#ffd23f')
}

// A giant treads an enemy flat, and the ground shakes.
function crush(game, enemy, box) {
  const kind = ENEMIES[enemy.kind]
  const middle = box.x + box.w / 2
  enemy.dead = 0.001
  game.points += kind.points
  game.shake = Math.max(game.shake, 6)
  burst(game, middle, box.y + box.h - 4, 16, [kind.color, '#ffffff', '#d9734a'], 220, { gravity: 700 })
  popText(game, middle, box.y - 6, `+${kind.points}`, POWERS.giant.color)
}

// Whether there is ground, not a pit, under this x.
const overGround = (game, x) => game.grounds.some((ground) => x >= ground.x && x < ground.x + ground.w)

// The astronaut's hitbox against enemies, stars and power-ups. A giant's grows
// up and out from its feet; against the ground it stays the usual size.
function heroBox(game) {
  const { hero, scale } = game
  const w = HERO_W * scale
  const h = HERO_H * scale
  return { x: hero.x + (HERO_W - w) / 2, y: hero.y + HERO_H - h, w, h }
}

// Where the ray gun is held: its top left, in front of the astronaut's chest,
// and the screen px per art pixel it is drawn at (smaller than the items').
const GUN_MUZZLE = [11, 2.5] // the end of the barrel, in the gun's art pixels
function gunAt(game) {
  const { hero, scale } = game
  return { x: hero.x + HERO_W / 2 + 4 * scale, y: hero.y + HERO_H - (HERO_H * scale) / 2 - 4 * scale, px: 2 * scale }
}

// How far the astronaut's feet are above whatever is below them (Infinity over a pit).
function heightAboveGround(game) {
  const { hero } = game
  const feet = hero.y + HERO_H
  let below = game.lavaWalk && LAVA_Y >= feet - 1 ? LAVA_Y : Infinity
  const consider = (top, x, w) => {
    if (top >= feet - 1 && hero.x + HERO_W > x + 3 && hero.x < x + w - 3) below = Math.min(below, top)
  }
  for (const platform of game.platforms) consider(platform.y, platform.x, platform.w)
  for (const ground of game.grounds) consider(ground.top, ground.x, ground.w)
  return below - feet
}

// Advances the game by dt seconds. Returns why the run ended, or null.
function step(game, dt, input, width) {
  const { hero, powers } = game
  game.time += dt
  for (const kind of Object.keys(powers)) powers[kind] = Math.max(0, powers[kind] - dt)
  game.safe = Math.max(0, game.safe - dt)
  game.doubleWait = Math.max(0, game.doubleWait - dt)
  game.shake = Math.max(0, game.shake - dt * 30)
  // Grow into a giant, and shrink back as the power runs out.
  const wantScale = powers.giant > GIANT_GROW ? GIANT_SCALE : 1
  const grow = ((GIANT_SCALE - 1) / GIANT_GROW) * dt
  game.scale = Math.max(1, Math.min(GIANT_SCALE, game.scale + Math.max(-grow, Math.min(grow, wantScale - game.scale))))

  // Always running forward, up to a sprint.
  hero.vx += (RUN_SPEED - hero.vx) * Math.min(1, dt * 12)
  hero.x += hero.vx * dt

  // The side of any ground higher than the astronaut's feet is a wall.
  for (const ground of game.grounds) {
    if (hero.y + HERO_H > ground.top + 4 && hero.x < ground.x + ground.w && hero.x + HERO_W > ground.x) {
      hero.x = hero.x + HERO_W / 2 < ground.x + ground.w / 2 ? ground.x - HERO_W : ground.x + ground.w
      hero.vx = 0
    }
  }

  // The jetpack floats the astronaut. When it runs out over a pit, it keeps
  // going a little longer, until there is ground below.
  let floating = powers.jetpack > 0
  if (!floating && game.floatGrace > 0) {
    game.floatGrace = overGround(game, hero.x + HERO_W / 2) ? 0 : game.floatGrace - dt
    floating = game.floatGrace > 0
  }
  game.floating = floating

  // Lava boots make the lava solid underfoot. They also keep going a little
  // longer when they run out over a pit, until there is ground below.
  let lavaWalk = powers.boots > 0
  if (!lavaWalk && game.lavaGrace > 0) {
    game.lavaGrace = overGround(game, hero.x + HERO_W / 2) ? 0 : game.lavaGrace - dt
    lavaWalk = game.lavaGrace > 0
  }
  game.lavaWalk = lavaWalk

  if (input.jump) {
    hero.buffer = JUMP_BUFFER
    input.jump = false
  }
  hero.buffer = Math.max(0, hero.buffer - dt)
  hero.coyote = hero.onGround ? COYOTE : Math.max(0, hero.coyote - dt)
  if (floating && hero.buffer > 0) {
    hero.vy = -FLOAT_LIFT
    hero.buffer = 0
  } else if (hero.buffer > 0 && hero.coyote > 0) {
    hero.vy = -JUMP_SPEED
    hero.buffer = 0
    hero.coyote = 0
  } else if (hero.buffer > 0 && !hero.onGround && game.doubleWait <= 0 && heightAboveGround(game) > LANDING_SOON) {
    // A second jump in mid-air, then it needs to recharge. A click just
    // before landing is left to jump on landing instead.
    hero.vy = -DOUBLE_JUMP_SPEED
    hero.buffer = 0
    game.doubleWait = DOUBLE_JUMP_WAIT
    burst(game, hero.x + HERO_W / 2, hero.y + HERO_H, 12, ['#7dff6b', '#ffffff'], 160, { gravity: 0, life: 0.35 })
  }

  const wasOnGround = hero.onGround
  const fallSpeed = hero.vy
  const prevBottom = hero.y + HERO_H
  if (floating) {
    // Drift toward the hover height, bobbing gently.
    const target = FLOAT_Y + Math.sin(game.time * 4) * 6 - HERO_H
    hero.vy += ((target - hero.y) * 10 - hero.vy) * Math.min(1, dt * 5)
  } else {
    hero.vy = Math.min(hero.vy + GRAVITY * dt, 1400)
  }
  hero.y += hero.vy * dt
  if (hero.y < SKY_LIMIT) {
    hero.y = SKY_LIMIT
    hero.vy = Math.max(0, hero.vy)
  }
  hero.onGround = false
  if (hero.vy >= 0) {
    // Land on the highest surface the feet passed this frame.
    const bottom = hero.y + HERO_H
    let floor = Infinity
    const consider = (top, x, w) => {
      if (prevBottom > top + 1 || bottom < top || hero.x + HERO_W <= x + 3 || hero.x >= x + w - 3) return
      floor = Math.min(floor, top)
    }
    for (const platform of game.platforms) consider(platform.y, platform.x, platform.w)
    for (const ground of game.grounds) consider(ground.top, ground.x, ground.w)
    if (lavaWalk) consider(LAVA_Y, hero.x - TILE, HERO_W + 2 * TILE)
    if (floor < Infinity) {
      hero.y = floor - HERO_H
      hero.vy = 0
      hero.onGround = true
      if (!wasOnGround && fallSpeed > 380) {
        const dust = floor === LAVA_Y ? ['#ffd23f', '#ff7a1a'] : ['#d9734a', '#f0a26a']
        burst(game, hero.x + HERO_W / 2, floor - 2, 8 * game.scale, dust, 120 * game.scale, { gravity: 300, life: 0.4 })
        if (powers.giant > 0) game.shake = Math.max(game.shake, 8)
      }
    }
  }
  const onLava = hero.onGround && hero.y + HERO_H > LAVA_Y - 1
  // Red dust kicked up by the sprint (sparks, running on lava).
  if (hero.onGround && Math.random() < dt * 14) {
    game.particles.push({
      x: hero.x + HERO_W / 2 - 8,
      y: hero.y + HERO_H - 3,
      vx: -(20 + Math.random() * 30),
      vy: -30 - Math.random() * 30,
      gravity: 120,
      life: 1,
      span: 0.35,
      color: onLava ? '#ffd23f' : '#d9734a',
      size: PX
    })
  }
  // The lava cools to a dark crust under each step of the boots.
  if (onLava && Math.random() < dt * 30) {
    game.particles.push({ x: hero.x + HERO_W / 2 - 6, y: LAVA_Y - 1, vx: 0, vy: 0, gravity: 0, life: 1, span: 1.1, color: '#3b1d14', size: 9 })
  }
  // A giant's steps shake the ground.
  if (powers.giant > 0 && hero.onGround) {
    game.giantStep -= dt
    if (game.giantStep <= 0) {
      game.giantStep = GIANT_STEP
      game.shake = Math.max(game.shake, 4)
      burst(game, hero.x + HERO_W / 2, hero.y + HERO_H - 2, 6, ['#d9734a', '#f0a26a'], 110, { gravity: 400, life: 0.35 })
    }
  }

  if (hero.y + HERO_H > LAVA_Y + 6) {
    const middle = hero.x + HERO_W / 2
    burst(game, middle, LAVA_Y, 26, ['#ffd23f', '#ff7a1a', '#ff3b0a'], 320, { gravity: 1100, life: 0.8 })
    if (!shieldSave(game, middle, LAVA_Y)) return 'lava'
    hero.y = LAVA_Y + 6 - HERO_H
    hero.vy = -LAVA_BOUNCE
  }

  hero.maxX = Math.max(hero.maxX, hero.x)
  game.camX = Math.max(game.camX, hero.x - width * CAMERA_LEAD)
  // The camera rises when the astronaut jumps high (camY < 0 is up), quickly on
  // the way up and gently back down, and never lets its head leave the view.
  const me = heroBox(game)
  const wantY = Math.min(0, me.y - CAMERA_TOP)
  game.camY += (wantY - game.camY) * Math.min(1, dt * (wantY < game.camY ? 14 : 5))
  game.camY = Math.min(0, game.camY, me.y - 4)

  for (const enemy of game.enemies) {
    if (enemy.fly) {
      enemy.x += enemy.fly.vx * dt
      enemy.fly.vy += GRAVITY * dt
      enemy.fly.y += enemy.fly.vy * dt
      enemy.fly.rot += enemy.fly.spin * dt
      continue
    }
    if (enemy.dead) {
      enemy.dead += dt
      continue
    }
    const kind = ENEMIES[enemy.kind]
    if (enemy.kind === 'scorpion') {
      // A scorpion charges at the astronaut when it comes close on its level.
      const gap = hero.x + HERO_W / 2 - (enemy.x + kind.w / 2)
      enemy.charging = Math.abs(gap) < 170 && Math.abs(hero.y + HERO_H - enemy.top) < 50
      if (enemy.charging) enemy.dir = gap < 0 ? -1 : 1
    }
    enemy.x += enemy.dir * enemy.speed * pose(enemy, game.time).pace * dt
    if (enemy.x < enemy.minX) {
      enemy.x = enemy.minX
      enemy.dir = 1
    } else if (enemy.x > enemy.maxX) {
      enemy.x = enemy.maxX
      enemy.dir = -1
    }
    const box = enemyBox(enemy, game.time)
    if (!overlaps(me.x, me.y, me.w, me.h, box.x, box.y, box.w, box.h)) continue
    const middle = box.x + box.w / 2
    if (powers.giant > 0) {
      crush(game, enemy, box)
    } else if (kind.stomp && hero.vy > 0 && prevBottom <= box.y + 10) {
      hero.vy = -STOMP_BOUNCE
      game.points += kind.points
      burst(game, middle, box.y + box.h - 6, 10, [kind.color, '#ffffff'], 160, { gravity: 600 })
      if (enemy.kind === 'squid') burst(game, middle, box.y + box.h - 6, 12, ['#2a1040', '#4a1f6b'], 140, { gravity: 200, life: 0.7, size: PX * 2 })
      popText(game, middle, box.y - 6, `+${kind.points}`, '#ffffff')
      enemy.dead = 0.001
    } else if (powers.burger > 0) {
      knock(game, enemy, box)
    } else if (game.safe > 0) {
      // still blinking after the shield broke: no harm done
    } else if (shieldSave(game, hero.x + HERO_W / 2, hero.y + HERO_H / 2)) {
      knock(game, enemy, box)
    } else {
      burst(game, hero.x + HERO_W / 2, hero.y + HERO_H / 2, 22, ['#ffffff', '#ff7a1a', '#d9d9d9'], 300, { gravity: 700, life: 0.7 })
      return 'hit'
    }
  }

  // The blaster fires by itself, straight ahead; a shot knocks over whatever it
  // hits, crystal crabs too, and stops at a wall.
  if (powers.blaster > 0) {
    game.shotWait -= dt
    if (game.shotWait <= 0) {
      game.shotWait = SHOT_EVERY
      const gun = gunAt(game)
      const y = gun.y + GUN_MUZZLE[1] * gun.px
      const x = gun.x + GUN_MUZZLE[0] * gun.px
      game.shots.push({ x: x - SHOT_W / 2, y, life: SHOT_LIFE })
      burst(game, x, y, 4, [POWERS.blaster.color, '#ffffff'], 90, { gravity: 0, life: 0.18 })
    }
  } else {
    game.shotWait = 0
  }
  for (const shot of game.shots) {
    shot.x += SHOT_SPEED * dt
    shot.life -= dt
    const tip = shot.x + SHOT_W
    const blocked =
      game.grounds.some((ground) => shot.y > ground.top && tip > ground.x && shot.x < ground.x + ground.w) ||
      game.platforms.some((platform) => shot.y > platform.y && shot.y < platform.y + 12 && tip > platform.x && shot.x < platform.x + platform.w)
    if (blocked) {
      shot.life = 0
      burst(game, tip, shot.y, 5, [POWERS.blaster.color, '#ffd6fb'], 120, { gravity: 200, life: 0.25 })
      continue
    }
    for (const enemy of game.enemies) {
      if (enemy.fly || enemy.dead) continue
      const box = enemyBox(enemy, game.time)
      if (!overlaps(shot.x, shot.y - 3, SHOT_W, 6, box.x, box.y, box.w, box.h)) continue
      knock(game, enemy, box)
      shot.life = 0
      break
    }
  }
  game.shots = game.shots.filter((shot) => shot.life > 0)

  // The magnet pulls nearby stars in.
  if (powers.magnet > 0) {
    const hx = me.x + me.w / 2
    const hy = me.y + me.h / 2
    for (const star of game.stars) {
      const dx = hx - (star.x + STAR_SIZE / 2)
      const dy = hy - (star.y + STAR_SIZE / 2)
      const d = Math.hypot(dx, dy)
      if (d < 1 || d > MAGNET_RANGE) continue
      const pull = Math.min(d, 650 * dt)
      star.x += (dx / d) * pull
      star.y += (dy / d) * pull
    }
  }

  const behind = game.camX - 200
  game.stars = game.stars.filter((star) => {
    const taken = overlaps(me.x, me.y, me.w, me.h, star.x, star.y, STAR_SIZE, STAR_SIZE)
    if (taken) {
      game.points += STAR_POINTS
      burst(game, star.x + STAR_SIZE / 2, star.y + STAR_SIZE / 2, 10, ['#ffd23f', '#fffbe6'], 180, { gravity: 200, life: 0.45 })
      popText(game, star.x + STAR_SIZE / 2, star.y - 4, `+${STAR_POINTS}`, '#ffd23f')
    }
    return !taken && star.x + STAR_SIZE > behind
  })
  game.items = game.items.filter((item) => {
    const [w, h] = itemSize(item.kind)
    const taken = overlaps(me.x, me.y, me.w, me.h, item.x, item.y, w, h)
    if (taken) {
      const power = POWERS[item.kind]
      powers[item.kind] = power.time
      if (item.kind === 'jetpack') game.floatGrace = FLOAT_GRACE
      if (item.kind === 'boots') game.lavaGrace = LAVA_GRACE
      burst(game, item.x + w / 2, item.y + h / 2, 24, [power.color, '#ffffff', '#ff006e', '#06d6a0', '#3a86ff'], 300, { gravity: 300, life: 0.7 })
      popText(game, item.x + w / 2, item.y - 6, power.label, '#ffffff')
    }
    return !taken && item.x + w > behind
  })

  // Sparkles trail behind the astronaut while smashing.
  if (powers.burger > 0 && Math.random() < dt * 40) {
    game.particles.push({
      x: me.x + Math.random() * me.w,
      y: me.y + Math.random() * me.h,
      vx: -hero.vx * 0.2,
      vy: -20 - Math.random() * 40,
      gravity: 0,
      life: 1,
      span: 0.45,
      color: `hsl(${Math.floor(Math.random() * 360)},100%,70%)`,
      size: PX
    })
  }
  // Jetpack flames while floating.
  if (floating && Math.random() < dt * 50) {
    game.particles.push({
      x: hero.x + 2 + Math.random() * 4,
      y: hero.y + HERO_H - 14,
      vx: -40 - Math.random() * 40,
      vy: 90 + Math.random() * 60,
      gravity: 0,
      life: 1,
      span: 0.3,
      color: Math.random() < 0.5 ? '#ffd23f' : '#ff7a1a',
      size: PX
    })
  }
  // Embers float up out of the lava in the pits.
  if (Math.random() < dt * 6) {
    const ex = game.camX + Math.random() * width
    if (!game.grounds.some((ground) => ex >= ground.x && ex < ground.x + ground.w)) {
      game.particles.push({
        x: ex,
        y: LAVA_Y - 3,
        vx: (Math.random() - 0.5) * 20,
        vy: -60 - Math.random() * 70,
        gravity: 40,
        life: 1,
        span: 0.9 + Math.random() * 0.6,
        color: Math.random() < 0.5 ? '#ffb703' : '#ff6608',
        size: PX
      })
    }
  }
  stepParticles(game, dt)

  game.enemies = game.enemies.filter((enemy) => {
    if (enemy.dead >= 0.4 || (enemy.fly && enemy.fly.y > HEIGHT + 80)) return false
    return enemy.x + ENEMIES[enemy.kind].w > behind
  })
  game.grounds = game.grounds.filter((ground) => ground.x + ground.w > behind)
  game.platforms = game.platforms.filter((platform) => platform.x + platform.w > behind)
  extend(game, game.camX + width + 600)

  return null
}

// flip draws it mirrored, facing the other way.
function drawSprite(ctx, sprite, x, y, flip = false) {
  const w = sprite.width * PX
  const h = sprite.height * PX
  if (!flip) {
    ctx.drawImage(sprite, Math.round(x), Math.round(y), w, h)
    return
  }
  ctx.save()
  ctx.translate(Math.round(x) + w, Math.round(y))
  ctx.scale(-1, 1)
  ctx.drawImage(sprite, 0, 0, w, h)
  ctx.restore()
}

// Draws one frame of the astronaut's sheet, centred on cx with its feet at
// feetY, scale times its usual size.
function drawHero(ctx, sheet, row, frame, cx, feetY, scale) {
  const size = Math.round(FRAME * scale)
  ctx.drawImage(
    sheet,
    frame * FRAME,
    row * FRAME,
    FRAME,
    FRAME,
    Math.round(cx - FRAME_MID * scale),
    Math.round(feetY - ASTRONAUT_FEET * scale),
    size,
    size
  )
}

// Lays a pale blue copy over a drawn sprite, to show it can be knocked over.
function drawScared(ctx, overlay, x, y, flip) {
  ctx.globalAlpha = 0.6
  drawSprite(ctx, overlay, x, y, flip)
  ctx.globalAlpha = 1
}

function drawEnemy(ctx, enemy, sprites, cam, time, scared) {
  const { w, h } = ENEMIES[enemy.kind]
  const left = enemy.x - cam
  const crawler = sprites.crawlers[enemy.kind]

  if (enemy.fly) {
    ctx.save()
    ctx.translate(Math.round(left + w / 2), Math.round(enemy.fly.y - h / 2))
    ctx.rotate(enemy.fly.rot)
    const sprite = crawler ? crawler[0] : enemy.kind === 'jelly' ? sprites.jelly.stand : sprites.alien.walk[0]
    const sw = sprite.width * PX
    const sh = sprite.height * PX
    ctx.drawImage(sprite, -sw / 2, -sh / 2, sw, sh)
    ctx.restore()
    return
  }

  if (enemy.dead) {
    ctx.globalAlpha = Math.max(0, 1 - enemy.dead / 0.4)
    if (enemy.kind === 'jelly') drawSprite(ctx, sprites.jelly.flat, left, enemy.top - h)
    else if (enemy.kind === 'alien') {
      const flat = sprites.alien.flat
      drawSprite(ctx, flat, left + w / 2 - (flat.width * PX) / 2, enemy.top - flat.height * PX)
    } else {
      // squashed flat onto the ground
      const sprite = crawler[0]
      const sw = sprite.width * PX
      const sh = Math.round(sprite.height * PX * 0.35)
      ctx.drawImage(sprite, Math.round(left + w / 2 - sw / 2), Math.round(enemy.top - sh), sw, sh)
    }
    ctx.globalAlpha = 1
    return
  }

  const { frame, lift } = pose(enemy, time)
  if (enemy.kind === 'jelly') {
    const set = scared ? sprites.jellyScared : sprites.jelly
    drawSprite(ctx, frame ? set.squash : set.stand, left, enemy.top - h - lift)
    return
  }
  if (enemy.kind === 'alien') {
    const sprite = (scared ? sprites.alienScared : sprites.alien).walk[frame]
    drawSprite(ctx, sprite, left + w / 2 - (sprite.width * PX) / 2, enemy.top - sprite.height * PX)
    return
  }
  // The crawlers face left, and turn around to walk right.
  const sprite = crawler[frame]
  const x = left + w / 2 - (sprite.width * PX) / 2
  const y = enemy.top - sprite.height * PX - lift
  const flip = enemy.dir > 0
  drawSprite(ctx, sprite, x, y, flip)
  if (scared) drawScared(ctx, sprites.crawlersScared[enemy.kind][frame], x, y, flip)
}

// A timed power-up shows steadily, then blinks as it is about to run out.
const showing = (left, time) => left > POWER_WARNING || (left > 0 && Math.sin(time * 22) > 0)

function draw(ctx, game, sprites, width, dpr) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, width, HEIGHT)
  const cam = Math.round(game.camX)
  const camY = Math.round(game.camY)
  const { time, hero, powers } = game
  drawMarsSky(ctx, { width, height: HEIGHT, cam, camY, time })
  // Everything in the world moves with the camera, and shakes under a giant's
  // feet; the badge in the corner does not.
  const shakeX = game.shake > 0 ? Math.round((Math.random() - 0.5) * game.shake) : 0
  const shakeY = game.shake > 0 ? Math.round((Math.random() - 0.5) * game.shake) : 0
  ctx.save()
  ctx.translate(shakeX, shakeY - camY)
  drawLava(ctx, { width, height: HEIGHT, surface: LAVA_Y, cam, time })

  for (const ground of game.grounds) {
    const x = Math.round(ground.x) - cam
    if (x > width || x + ground.w < 0) continue
    drawMarsGround(ctx, ground, x, { height: HEIGHT, lavaY: LAVA_Y, time })
  }

  // Steel landing platforms with blinking lights at the ends.
  for (const platform of game.platforms) {
    const x = Math.round(platform.x) - cam
    if (x > width || x + platform.w < 0) continue
    const y = platform.y
    ctx.fillStyle = '#4b5566'
    ctx.fillRect(x, y, platform.w, 12)
    ctx.fillStyle = '#c8d1dc'
    ctx.fillRect(x, y, platform.w, 3)
    ctx.fillStyle = '#2b313c'
    ctx.fillRect(x, y + 9, platform.w, 3)
    ctx.fillStyle = '#7d8899'
    for (let tx = TILE; tx < platform.w; tx += TILE) ctx.fillRect(x + tx, y + 3, 3, 6)
    ctx.fillStyle = Math.sin(time * 4 + platform.x) > 0 ? '#3ef0ff' : '#1b6f8a'
    ctx.fillRect(x + 3, y + 4, 3, 3)
    ctx.fillRect(x + platform.w - 6, y + 4, 3, 3)
  }

  for (const star of game.stars) {
    const x = star.x - cam
    if (x > width || x + STAR_SIZE < 0) continue
    const bob = Math.sin(time * 4 + star.x * 0.05) > 0 ? 0 : -PX
    drawSprite(ctx, sprites.star, x, star.y + bob)
    if (Math.sin(time * 3 + star.x) > 0.9) {
      // a glint
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(Math.round(x + 18), Math.round(star.y + bob), PX, PX)
      ctx.fillRect(Math.round(x + 15), Math.round(star.y + bob + 3), PX, PX)
      ctx.fillRect(Math.round(x + 21), Math.round(star.y + bob + 3), PX, PX)
      ctx.fillRect(Math.round(x + 18), Math.round(star.y + bob + 6), PX, PX)
    }
  }

  for (const item of game.items) {
    const [w, h] = itemSize(item.kind)
    const x = item.x - cam
    if (x > width + 40 || x + w < -40) continue
    const y = item.y + Math.round(Math.sin(time * 3 + item.x) * 2) * PX
    const cx = x + w / 2
    const cy = y + h / 2
    const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34)
    halo.addColorStop(0, `rgba(${POWERS[item.kind].glow},${0.35 + 0.15 * Math.sin(time * 6)})`)
    halo.addColorStop(1, `rgba(${POWERS[item.kind].glow},0)`)
    ctx.fillStyle = halo
    ctx.fillRect(cx - 34, cy - 34, 68, 68)
    drawSprite(ctx, sprites.items[item.kind], x, y)
  }

  // Enemies look scared while the astronaut is smashing, or a giant.
  const smashing = powers.burger > 0
  const scared = showing(Math.max(powers.burger, powers.giant), time)
  for (const enemy of game.enemies) {
    if (enemy.x - cam > width + 40 || enemy.x - cam < -60) continue
    drawEnemy(ctx, enemy, sprites, cam, time, scared)
  }

  for (const p of game.particles) {
    if (p.text) continue
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5))
    ctx.fillStyle = p.color
    ctx.fillRect(Math.round(p.x - cam), Math.round(p.y), p.size, p.size)
  }
  ctx.globalAlpha = 1

  // Blaster shots: hot pink bolts with a white-hot core.
  for (const shot of game.shots) {
    const x = Math.round(shot.x - cam)
    const y = Math.round(shot.y)
    ctx.globalAlpha = Math.min(1, shot.life / 0.15)
    ctx.fillStyle = `rgba(${POWERS.blaster.glow},0.35)`
    ctx.fillRect(x - 9, y - 3, SHOT_W + 9, 6)
    ctx.fillStyle = POWERS.blaster.color
    ctx.fillRect(x, y - 2, SHOT_W, 4)
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(x + 4, y - 1, SHOT_W - 5, 2)
  }
  ctx.globalAlpha = 1

  // After the shield breaks the astronaut blinks for a moment.
  const blinkOff = game.safe > 0 && Math.floor(time * 16) % 2 === 0
  if (sprites.astronaut && game.over !== 'lava' && !blinkOff) {
    const speed = Math.abs(hero.vx)
    let anim = ANIMATIONS.idle
    let frame
    if (!hero.onGround) {
      // Jump frames follow the vertical speed: rising, top, falling.
      anim = ANIMATIONS.jump
      frame = Math.max(0, Math.min(anim.frames - 1, Math.floor(((hero.vy + JUMP_SPEED) / (2 * JUMP_SPEED)) * anim.frames)))
    } else {
      if (speed > 200) anim = ANIMATIONS.sprint
      else if (speed > 110) anim = ANIMATIONS.run
      else if (speed > 25) anim = ANIMATIONS.walk
      frame = Math.floor(time * anim.fps) % anim.frames
    }
    const row = hero.facing < 0 ? anim.left : anim.right
    const { scale } = game
    const feet = hero.y + HERO_H
    const cx = hero.x + HERO_W / 2 - cam
    const cy = feet - (HERO_H * scale) / 2
    const hue = Math.floor(time * 400) % 360
    if (smashing) {
      const r = 42 * scale
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, r)
      aura.addColorStop(0, `hsla(${hue},100%,70%,0.55)`)
      aura.addColorStop(1, `hsla(${hue},100%,60%,0)`)
      ctx.fillStyle = aura
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    }
    if (game.lavaWalk) {
      // the lava boots glow with the heat
      const r = 20 * scale
      const heat = ctx.createRadialGradient(cx, feet - 3, 2, cx, feet - 3, r)
      heat.addColorStop(0, `rgba(${POWERS.boots.glow},${0.55 + 0.15 * Math.sin(time * 9)})`)
      heat.addColorStop(1, `rgba(${POWERS.boots.glow},0)`)
      ctx.fillStyle = heat
      ctx.fillRect(cx - r, feet - 3 - r, r * 2, r * 2)
    }
    if (game.floating) {
      // the jetpack's flame
      const flicker = Math.floor(time * 20) % 2
      ctx.fillStyle = '#ff7a1a'
      ctx.fillRect(Math.round(cx - 12 * scale), Math.round(feet - 12 * scale), Math.round(6 * scale), Math.round((9 + flicker * 3) * scale))
      ctx.fillStyle = '#ffd23f'
      ctx.fillRect(Math.round(cx - 12 * scale), Math.round(feet - 12 * scale), Math.round(6 * scale), Math.round((3 + flicker * 3) * scale))
    }
    drawHero(ctx, sprites.astronaut, row, frame, cx, feet, scale)
    if (showing(powers.burger, time) && sprites.astronautGlow) {
      ctx.globalAlpha = 0.3 + 0.25 * Math.sin(time * 30)
      drawHero(ctx, sprites.astronautGlow, row, frame, cx, feet, scale)
      ctx.globalAlpha = 1
    }
    if (showing(powers.blaster, time)) {
      // the ray gun, held out in front
      const gun = gunAt(game)
      const gunSprite = sprites.items.blaster
      ctx.drawImage(gunSprite, Math.round(gun.x - cam), Math.round(gun.y), Math.round(gunSprite.width * gun.px), Math.round(gunSprite.height * gun.px))
    }
    if (showing(powers.magnet, time)) {
      // a ring of sparks circling the astronaut
      for (let i = 0; i < 8; i += 1) {
        const a = time * 4 + (i * Math.PI) / 4
        ctx.fillStyle = i % 2 ? '#ffffff' : '#ff4d6d'
        ctx.globalAlpha = 0.75
        ctx.fillRect(Math.round(cx + Math.cos(a) * 34 * scale - 1), Math.round(cy + Math.sin(a) * 34 * scale - 1), PX, PX)
      }
      ctx.globalAlpha = 1
    }
    if (showing(powers.shield, time)) {
      ctx.beginPath()
      ctx.arc(cx, cy, 31 * scale, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(62,240,255,0.12)'
      ctx.fill()
      ctx.lineWidth = 2
      ctx.strokeStyle = `rgba(62,240,255,${0.65 + 0.2 * Math.sin(time * 5)})`
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, 25 * scale, Math.PI * 1.1, Math.PI * 1.45)
      ctx.strokeStyle = 'rgba(255,255,255,0.7)'
      ctx.stroke()
    }

    // How long each power-up has left, stacked over the astronaut's head.
    const barW = 30
    const bx = Math.round(cx - barW / 2)
    let by = Math.round(feet - HERO_H * scale - 14)
    for (const kind of Object.keys(POWERS)) {
      if (powers[kind] <= 0) continue
      ctx.fillStyle = 'rgba(0,0,0,0.6)'
      ctx.fillRect(bx - 1, by - 1, barW + 2, 5)
      ctx.fillStyle = kind === 'burger' ? `hsl(${hue},100%,65%)` : POWERS[kind].color
      ctx.fillRect(bx, by, Math.ceil((barW * powers[kind]) / POWERS[kind].time), 3)
      by -= 6
    }
  }

  ctx.font = '700 12px Roboto, sans-serif'
  ctx.textAlign = 'center'
  for (const p of game.particles) {
    if (!p.text) continue
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5))
    ctx.fillStyle = p.color
    ctx.fillText(p.text, Math.round(p.x - cam), Math.round(p.y))
  }
  ctx.globalAlpha = 1
  ctx.textAlign = 'start'
  ctx.restore()

  // The double jump's badge, top left: it glows when ready, and the bar under
  // it fills back up while it recharges.
  const ready = game.doubleWait <= 0
  const icon = ready ? sprites.doubleReady : sprites.doubleWait
  const iconX = 12
  const iconY = 10
  if (ready) {
    const glow = ctx.createRadialGradient(iconX + 9, iconY + 10, 2, iconX + 9, iconY + 10, 22)
    glow.addColorStop(0, `rgba(125,255,107,${0.25 + 0.1 * Math.sin(time * 4)})`)
    glow.addColorStop(1, 'rgba(125,255,107,0)')
    ctx.fillStyle = glow
    ctx.fillRect(iconX - 13, iconY - 12, 44, 44)
  }
  ctx.drawImage(icon, iconX, iconY, icon.width * 2, icon.height * 2)
  ctx.fillStyle = 'rgba(0,0,0,0.6)'
  ctx.fillRect(iconX - 1, iconY + 23, 20, 5)
  ctx.fillStyle = ready ? '#7dff6b' : '#9aa0a6'
  ctx.fillRect(iconX, iconY + 24, Math.round(18 * (1 - game.doubleWait / DOUBLE_JUMP_WAIT)), 3)
}

// Everything but the astronaut, which comes from its sheet, is drawn from code.
function makeSprites() {
  const crawlers = Object.fromEntries(
    Object.entries(CRAWLERS).map(([kind, { frames, colors }]) => [kind, frames.map((rows) => makeSprite(rows, colors))])
  )
  return {
    star: makeSprite(STAR, STAR_COLORS),
    doubleReady: makeSprite(DOUBLE_ICON, DOUBLE_READY),
    doubleWait: makeSprite(DOUBLE_ICON, DOUBLE_WAIT),
    items: Object.fromEntries(Object.keys(ITEM_ART).map((kind) => [kind, makeSprite(ITEM_ART[kind], ITEM_COLORS[kind])])),
    jelly: makeJelly(JELLY_COLORS),
    jellyScared: makeJelly(SCARED_COLORS),
    alien: makeAlien(ALIEN_COLORS),
    alienScared: makeAlien(ALIEN_SCARED),
    crawlers,
    crawlersScared: Object.fromEntries(
      Object.entries(crawlers).map(([kind, frames]) => [kind, frames.map((sprite) => silhouette(sprite, '#8fd8ff'))])
    ),
    astronaut: null,
    astronautGlow: null
  }
}

function AstroHop({ tabs }) {
  const [started, setStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(readHighScore)
  const trackRef = useRef(null)
  const canvasRef = useRef(null)
  const tapButtonRef = useRef(null)
  const gameRef = useRef(null)
  const spritesRef = useRef(null)
  const sizeRef = useRef({ width: 760, dpr: 1 })
  const inputRef = useRef({ jump: false })
  const playingRef = useRef(false)
  const hoverRef = useRef(false)
  const highScoreRef = useRef(highScore)
  const effectsRef = useRef(0)

  highScoreRef.current = highScore

  const render = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !gameRef.current || !spritesRef.current) return
    const { width, dpr } = sizeRef.current
    draw(canvas.getContext('2d'), gameRef.current, spritesRef.current, width, dpr)
  }, [])

  // After a run ends, keep the sparks and the lava moving for a moment.
  const runEffects = useCallback(() => {
    cancelAnimationFrame(effectsRef.current)
    let last = null
    let left = 0.9
    const tick = (now) => {
      const dt = last === null ? 0 : Math.min(now - last, 1000 / 30) / 1000
      last = now
      left -= dt
      const game = gameRef.current
      if (!game) return
      game.time += dt
      game.shake = Math.max(0, game.shake - dt * 30)
      stepParticles(game, dt)
      render()
      if (left > 0) effectsRef.current = requestAnimationFrame(tick)
    }
    effectsRef.current = requestAnimationFrame(tick)
  }, [render])

  useEffect(() => {
    const sprites = makeSprites()
    spritesRef.current = sprites
    const image = new Image()
    image.onload = () => {
      sprites.astronaut = image
      sprites.astronautGlow = silhouette(image, '#ffffff')
      render()
    }
    image.src = ASTRONAUT_SHEET
    const measure = () => {
      const canvas = canvasRef.current
      const track = trackRef.current
      if (!canvas || !track) return
      const width = track.clientWidth || 760
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { width, dpr }
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(HEIGHT * dpr)
      if (!gameRef.current) gameRef.current = createGame(width)
      render()
    }
    measure()
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(effectsRef.current)
    }
  }, [render])

  const start = useCallback(() => {
    cancelAnimationFrame(effectsRef.current)
    gameRef.current = createGame(sizeRef.current.width)
    inputRef.current.jump = false
    playingRef.current = true
    setScore(0)
    setGameOver(false)
    setStarted(true)
  }, [])

  const jump = useCallback(() => {
    inputRef.current.jump = true
  }, [])

  useEffect(() => {
    if (!started) return undefined
    let frame = 0
    let last = null
    let scoreShownAt = 0

    const loop = (now) => {
      const dt = last === null ? 0 : Math.min(now - last, 1000 / 30) / 1000
      last = now
      const game = gameRef.current
      const ended = step(game, dt, inputRef.current, sizeRef.current.width)
      render()
      const current = scoreOf(game)
      if (ended) {
        game.over = ended
        playingRef.current = false
        setScore(current)
        setStarted(false)
        setGameOver(true)
        if (current > highScoreRef.current) {
          highScoreRef.current = current
          setHighScore(current)
          writeHighScore(current)
        }
        runEffects()
        return
      }
      if (now - scoreShownAt > 120) {
        setScore(current)
        scoreShownAt = now
      }
      frame = requestAnimationFrame(loop)
    }

    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [started, render, runEffects])

  const onPointerDown = useCallback((event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    if (!playingRef.current) {
      start()
      return
    }
    jump()
  }, [jump, start])

  useEffect(() => {
    // On a phone, taps on the game or the TAP HERE button must not zoom, scroll
    // or focus the page (iPhones zoom in on a quick double tap). The pointer
    // events that jump still arrive. React's touch listeners cannot block
    // this, so these are added directly.
    const block = (event) => {
      if (event.cancelable) event.preventDefault()
    }
    const targets = [trackRef.current, tapButtonRef.current].filter(Boolean)
    for (const target of targets) {
      target.addEventListener('touchstart', block, { passive: false })
      target.addEventListener('touchend', block, { passive: false })
    }
    return () => {
      for (const target of targets) {
        target.removeEventListener('touchstart', block)
        target.removeEventListener('touchend', block)
      }
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code !== 'Space' && event.code !== 'ArrowUp') return
      if (playingRef.current) {
        event.preventDefault()
        if (!event.repeat) jump()
        return
      }
      if (!hoverRef.current) return
      event.preventDefault()
      start()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [jump, start])

  return (
    <>
      {/* On phones the score gets its own line, so it stays put as it grows. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
        {tabs}
        <p className="whitespace-nowrap text-xs font-medium tracking-wide tabular-nums text-white/70">
          Score {fourDigits(score)} / Best {fourDigits(highScore)}
        </p>
      </div>
      <div
        className="relative mt-4 border border-white/15"
        onMouseEnter={() => { hoverRef.current = true }}
        onMouseLeave={() => { hoverRef.current = false }}
      >
        <div
          ref={trackRef}
          className="relative h-64 cursor-pointer select-none overflow-hidden touch-none [-webkit-tap-highlight-color:transparent]"
          onPointerDown={onPointerDown}
          role="button"
          tabIndex={0}
          aria-label="Astro Hop. The astronaut runs on its own; click or press Space to jump."
        >
          <canvas ref={canvasRef} className="block h-64 w-full" aria-hidden="true" />
          {!started && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-ink/40 px-6 text-center text-sm font-medium tracking-wide text-white">
              {gameOver && <span>Game over. Score {score}</span>}
              <span className="hidden md:inline">
                {gameOver ? 'Click to play again' : 'Click or press Space to jump.'}
              </span>
              <span className="md:hidden">{gameOver ? 'Tap to play again' : 'Tap to jump'}</span>
              {!gameOver && (
                <span className="text-xs text-white/70">
                  Jump again in mid-air to double jump, once every 2 seconds. Grab power-ups to smash, grow into a giant, fire a blaster, pull in stars, walk on lava, float and shield yourself.
                </span>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 md:hidden">
        <button
          ref={tapButtonRef}
          type="button"
          onPointerDown={onPointerDown}
          className="btn w-full touch-none select-none [-webkit-tap-highlight-color:transparent]"
        >
          TAP HERE
        </button>
      </div>
    </>
  )
}

export default AstroHop
