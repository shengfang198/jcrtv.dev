// The night city behind the minigames: sky, twinkling stars, the moon, and
// three rows of lit buildings that move at different speeds (parallax).
const PX = 3 // screen px per art pixel

const MOON = [
  '.....mmmmm.....',
  '...mmMMMMMmm...',
  '..mMMMMMMMMMm..',
  '.mMMMddMMMMMMm.',
  '.mMMMddMMMMMMm.',
  'mMMMMMMMMMdMMMm',
  'mMMMMMMMMMMMMMm',
  'mMMdMMMMMMMMMMm',
  'mMMMMMMMMMMMMMm',
  'mMMMMMMMddMMMMm',
  '.mMMMMMMddMMMm.',
  '.mMMMMMMMMMMMm.',
  '..mMMMMMMMMMm..',
  '...mmMMMMMmm...',
  '.....mmmmm.....'
]
const MOON_COLORS = { M: '#f4efe0', m: '#bdb6a0', d: '#ddd5bc' }

// Three rows of buildings, far to near. Each moves at its own share of the
// camera's speed, which gives the parallax.
const SKYLINE = [
  { speed: 0.12, slot: 66, minH: 96, maxH: 150, wall: '#0b0c13', edge: '#141624', lit: 0.16, win: 3, cell: 9, glow: 0.35 },
  { speed: 0.25, slot: 93, minH: 72, maxH: 132, wall: '#11121b', edge: '#1c1e2d', lit: 0.26, win: 3, cell: 9, glow: 0.5 },
  { speed: 0.45, slot: 132, minH: 48, maxH: 114, wall: '#181926', edge: '#262840', lit: 0.34, win: 6, cell: 15, glow: 0.7 }
]
const WINDOW_COLORS = ['#ffc861', '#ffc861', '#ffc861', '#ffc861', '#ffe9a8', '#ffe9a8', '#8ab6ff']
const ROOF_SPACE = 36 // room above a building's top for its antenna, tank or spire

// Repeatable 0..1 noise, so the city does not change from frame to frame.
function noise(n) {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

const snap = (value) => Math.round(value / PX) * PX

let moonSprite = null

function moon() {
  if (moonSprite) return moonSprite
  moonSprite = document.createElement('canvas')
  moonSprite.width = MOON[0].length
  moonSprite.height = MOON.length
  const ctx = moonSprite.getContext('2d')
  MOON.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === '.') continue
      ctx.fillStyle = MOON_COLORS[row[x]]
      ctx.fillRect(x, y, 1, 1)
    }
  })
  return moonSprite
}

// Draws building i of a skyline row once: its body down to the bottom of the
// screen (so it shows through Robo Hop's pits), a rooftop, and lit or dark windows.
function makeBuilding(row, i, groundY, height) {
  const layer = SKYLINE[row]
  const r = (k) => noise(i * 9.13 + k * 1.71 + row * 37.7)
  const w = snap(layer.slot * (0.55 + r(1) * 0.4))
  const h = snap(layer.minH + r(2) * (layer.maxH - layer.minH))
  const roof = Math.floor(r(4) * 5)
  const pattern = Math.floor(r(5) * 3)
  const lit = layer.lit * (0.5 + r(6))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = ROOF_SPACE + h + (height - groundY)
  const ctx = canvas.getContext('2d')
  let top = ROOF_SPACE
  let light = null

  ctx.fillStyle = layer.wall
  if (roof === 1) {
    // a set-back top floor
    const inset = snap(w * 0.18)
    ctx.fillRect(inset, top, w - inset * 2, 12)
    top += 12
  } else if (roof === 2) {
    // an antenna with a light on top
    const ax = snap(w * (0.3 + r(7) * 0.4))
    ctx.fillRect(ax, top - 24, 3, 24)
    light = { x: ax, y: top - 27 }
  } else if (roof === 3) {
    // a water tank on legs
    const tx = snap(w * (0.15 + r(7) * 0.4))
    ctx.fillRect(tx, top - 15, 15, 9)
    ctx.fillRect(tx + 3, top - 6, 3, 6)
    ctx.fillRect(tx + 9, top - 6, 3, 6)
  } else if (roof === 4) {
    // a stepped spire
    const mid = snap(w / 2)
    for (let k = 0; k < 4; k += 1) {
      const half = Math.max(3, snap(w * 0.3) - k * 6)
      ctx.fillRect(mid - half, top - 6 * (k + 1), half * 2, 6)
    }
    ctx.fillRect(mid - 3, top - 33, 3, 9)
    light = { x: mid - 3, y: top - 36 }
  }
  ctx.fillRect(0, top, w, canvas.height - top)

  // The side facing the moon catches a little light; flat roofs get a parapet.
  ctx.fillStyle = layer.edge
  ctx.fillRect(w - 3, top, 3, canvas.height - top)
  if (roof === 0) ctx.fillRect(0, top, w, 3)

  const winH = layer.win === 6 && pattern === 1 ? 9 : layer.win
  for (let y = top + 9, floor = 0; y + winH < canvas.height; y += layer.cell, floor += 1) {
    const floorLit = noise(i * 3.7 + floor * 1.3 + row) < 0.1
    for (let x = 6, col = 0; x + layer.win <= w - 6; x += layer.cell, col += 1) {
      if (pattern === 2 && col % 3 === 2) continue
      const n = noise(i * 11.3 + floor * 7.1 + col * 3.9 + row * 5.5)
      if (floorLit || n < lit) {
        ctx.globalAlpha = layer.glow * (0.7 + 0.3 * noise(n * 99))
        ctx.fillStyle = WINDOW_COLORS[Math.floor(noise(n * 51.7) * WINDOW_COLORS.length)]
      } else {
        ctx.globalAlpha = 1
        ctx.fillStyle = 'rgba(255,255,255,0.035)'
      }
      ctx.fillRect(x, y, layer.win, winH)
    }
  }
  ctx.globalAlpha = 1

  return { canvas, x: i * layer.slot + snap((layer.slot - w) * r(3)), y: groundY - h - ROOF_SPACE, light }
}

const buildings = new Map()

function building(row, i, groundY, height) {
  const key = `${row}:${i}:${groundY}:${height}`
  let found = buildings.get(key)
  if (!found) {
    if (buildings.size > 300) buildings.clear()
    found = makeBuilding(row, i, groundY, height)
    buildings.set(key, found)
  }
  return found
}

// cam: how far the scene has scrolled, in px. groundY: where the buildings
// stand. time: seconds, for the twinkling and the blinking antenna lights.
export function drawNightCity(ctx, { width, height, groundY, cam, time }) {
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, '#040404')
  sky.addColorStop(0.55, '#070912')
  sky.addColorStop(1, '#141629')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)

  // Stars: a few bright ones with a cross of light, the rest small, all twinkling.
  const starShift = cam * 0.04
  for (let i = Math.floor(starShift / 17) - 1; i * 17 - starShift < width; i += 1) {
    const n = noise(i * 3.3)
    const x = Math.round(i * 17 - starShift + noise(i * 7.7) * 15)
    const y = 6 + Math.floor(noise(i * 5.1) * 32) * PX
    const big = n > 0.86
    const twinkle = 0.5 + 0.5 * Math.sin(time * (1.2 + n * 2.5) + i)
    ctx.globalAlpha = big ? 0.55 + twinkle * 0.45 : 0.22 + twinkle * 0.33
    ctx.fillStyle = n > 0.93 ? '#ffd9a8' : n < 0.1 ? '#bcd4ff' : '#ffffff'
    ctx.fillRect(x, y, big ? 3 : 2, big ? 3 : 2)
    if (n > 0.95) {
      ctx.globalAlpha *= 0.5
      ctx.fillRect(x - 3, y, 3, 3)
      ctx.fillRect(x + 3, y, 3, 3)
      ctx.fillRect(x, y - 3, 3, 3)
      ctx.fillRect(x, y + 3, 3, 3)
    }
  }
  ctx.globalAlpha = 1

  // The moon drifts slowest of all, and wraps round once it leaves the screen.
  const sprite = moon()
  const span = width + 120
  const mx = Math.round((((width * 0.78 - cam * 0.02) % span) + span) % span) - 60
  const my = 9
  const glow = ctx.createRadialGradient(mx + 22, my + 22, 8, mx + 22, my + 22, 84)
  glow.addColorStop(0, 'rgba(244,239,224,0.16)')
  glow.addColorStop(1, 'rgba(244,239,224,0)')
  ctx.fillStyle = glow
  ctx.fillRect(mx - 62, my - 62, 168, 168)
  ctx.drawImage(sprite, mx, my, sprite.width * PX, sprite.height * PX)

  SKYLINE.forEach((layer, row) => {
    const shift = cam * layer.speed
    for (let i = Math.floor(shift / layer.slot) - 1; i * layer.slot - shift < width; i += 1) {
      const b = building(row, i, groundY, height)
      const x = Math.round(b.x - shift)
      if (x + b.canvas.width < 0 || x > width) continue
      ctx.drawImage(b.canvas, x, b.y)
      if (b.light && Math.sin(time * 2.2 + i * 1.7) > 0.2) {
        ctx.fillStyle = '#ff3b3b'
        ctx.fillRect(x + b.light.x, b.y + b.light.y, 3, 3)
      }
    }
  })
}
