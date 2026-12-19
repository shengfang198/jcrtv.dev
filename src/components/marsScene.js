// Mars at night, behind and under Astro Hop: a starry sky with planets, three
// rows of red hills that move at different speeds (parallax), the lava in the
// pits, and the rocky ground the astronaut runs on.
const PX = 3 // screen px per art pixel

// Repeatable 0..1 noise, so the scene does not change from frame to frame.
function noise(n) {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

// Noise that changes smoothly along x: a gentle curve through noise() at whole numbers.
function smooth(x, seed) {
  const i = Math.floor(x)
  const f = x - i
  const t = f * f * (3 - 2 * f)
  return noise(i * 1.31 + seed) * (1 - t) + noise((i + 1) * 1.31 + seed) * t
}

const snap = (value) => Math.round(value / PX) * PX

// Blends two #rrggbb colours; t = 0 gives a, t = 1 gives b.
function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16)
  const pb = parseInt(b.slice(1), 16)
  const channel = (shift) => Math.round(((pa >> shift) & 255) * (1 - t) + ((pb >> shift) & 255) * t)
  return `rgb(${channel(16)},${channel(8)},${channel(0)})`
}

const SPACE = '#07040c'

// at: where across the screen it starts; y: the height of its middle;
// speed: its share of the camera's movement. The small grey ones are Mars's moons.
// wide: only on screens wide enough that the planets do not crowd each other.
const PLANETS = [
  { at: 0.72, y: 60, speed: 0.03, r: 13, bands: ['#ecd2a0', '#d9a660', '#e6bd80', '#c4874a', '#f0dcb2', '#d29a58'], ring: ['#d9c39c', '#a08865'], seed: 3 },
  { at: 0.2, y: 48, speed: 0.045, r: 7, sea: '#2f6fd6', land: '#45b46a', ice: '#eef6ff', air: '120,180,255', seed: 11 },
  { at: 0.07, y: 66, speed: 0.036, r: 10, bands: ['#a57ae0', '#7d50bd', '#b996ec', '#6a3fa3', '#9264d2'], seed: 7, wide: true },
  { at: 0.46, y: 27, speed: 0.06, r: 3, rock: ['#b0a49a', '#857a71'], seed: 5 },
  { at: 0.9, y: 84, speed: 0.07, r: 2, rock: ['#c4b8ac', '#94897f'], seed: 9, wide: true }
]
const WIDE = 640

const NEBULAE = [
  { at: 0.35, y: 50, r: 230, color: '131,56,236', alpha: 0.11 },
  { at: 0.85, y: 90, r: 180, color: '6,150,190', alpha: 0.07 },
  { at: 0.05, y: 20, r: 150, color: '255,0,110', alpha: 0.05 }
]

// A dense layer of faint stars far away and a sparser one of brighter stars.
const STAR_LAYERS = [
  { gap: 8, speed: 0.012, size: 2, dim: 0.16, glow: 0.24, rows: 50, seed: 0 },
  { gap: 21, speed: 0.03, size: 3, dim: 0.32, glow: 0.6, rows: 44, seed: 50 }
]

// Far to near: old volcanoes and peaks, flat-topped mesas, then low dunes.
// speed and lift: each row's share of the camera's movement across and up.
const RIDGES = [
  { speed: 0.08, lift: 0.2, body: '#2a1328', crest: '#3d1c36', base: 160, rise: 78, shape: 'peaks', haze: 0.16 },
  { speed: 0.18, lift: 0.35, body: '#471a22', crest: '#61252b', strata: '#3c1520', base: 192, rise: 56, shape: 'mesas', haze: 0.1 },
  { speed: 0.32, lift: 0.55, body: '#62251b', crest: '#7d3322', base: 212, rise: 34, shape: 'dunes' }
]
const CHUNK = 240 // hills are drawn once in strips this wide

// Draws a round planet pixel by pixel: colour bands, or sea, land and ice caps,
// or grey rock; the side away from the light in shadow with a dithered edge;
// and an optional ring that passes behind the planet and in front of it.
function makePlanet(p) {
  const { r } = p
  const pad = p.ring ? Math.ceil(r * 0.95) : 1
  const c = r + pad
  const size = c * 2 + 1
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  const dot = (x, y, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, 1, 1)
  }

  const ring = (front) => {
    if (!p.ring) return
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const dx = x - c
        const dy = y - c + dx * 0.22 // tilted a little
        const e = (dx / (r * 1.85)) ** 2 + (dy / (r * 0.42)) ** 2
        if (e < 0.55 || e > 1 || (e > 0.74 && e < 0.8) || (dy > 0) !== front) continue
        dot(x, y, e > 0.8 ? p.ring[1] : p.ring[0])
      }
    }
  }

  ring(false)
  const bandH = Math.max(2, Math.round(r / 4))
  for (let y = -r; y <= r; y += 1) {
    for (let x = -r; x <= r; x += 1) {
      const d = Math.sqrt(x * x + y * y)
      if (d > r + 0.3) continue
      let color
      if (p.bands) {
        const wobble = Math.round((smooth((x + r) / 3, p.seed) - 0.5) * 2)
        color = p.bands[Math.floor((y + r + wobble + 40) / bandH) % p.bands.length]
      } else if (p.sea) {
        const n = noise(Math.floor((x + 50) / 2) * 7.31 + Math.floor((y + 50) / 2) * 3.17 + p.seed)
        color = Math.abs(y) >= r - 1 ? p.ice : n > 0.58 ? p.land : p.sea
      } else {
        color = noise(x * 5.3 + y * 9.1 + p.seed) > 0.75 ? p.rock[1] : p.rock[0]
      }
      // The light comes from the upper left: the far side fades into shadow in
      // a few dithered steps, and the near edge catches a bright rim.
      const s = (x + y * 0.8) / r
      const shade = Math.max(0, Math.min(1, (s - 0.1) / 0.6))
      const level = Math.floor(shade * 3 + (((x + y) & 1) === 0 ? 0.35 : 0.65)) / 3
      if (level > 0) color = mix(color, SPACE, Math.min(1, level) * 0.72)
      else if (s < -0.55 && d > r - 1.5) color = mix(color, '#ffffff', 0.35)
      dot(c + x, c + y, color)
    }
  }
  ring(true)
  return canvas
}

let planetSprites = null

function ridgeTop(layer, row, wx) {
  const s = row * 17 + 3
  let h
  if (layer.shape === 'peaks') {
    h = smooth(wx / 120, s) * 0.55 + smooth(wx / 40, s + 3) * 0.3 + smooth(wx / 14, s + 5) * 0.15
    // Now and then a wide old volcano with a flat top.
    const vi = Math.round(wx / 1300)
    if (noise(vi * 2.3 + s) > 0.35) {
      const dist = Math.abs(wx - vi * 1300) / 340
      if (dist < 1) h = Math.max(h, Math.min(0.95, (1 - dist) * 1.4))
    }
  } else if (layer.shape === 'mesas') {
    h = Math.floor(smooth(wx / 90, s) * 4.5) / 4.5 + smooth(wx / 8, s + 2) * 0.06
  } else {
    h = smooth(wx / 70, s) * 0.75 + smooth(wx / 22, s + 4) * 0.25
  }
  return snap(layer.base - h * layer.rise)
}

const ridgeChunks = new Map()

// Draws one strip of a row of hills, down to the bottom of the screen.
function ridgeChunk(row, ci, height) {
  const key = `${row}:${ci}:${height}`
  let chunk = ridgeChunks.get(key)
  if (chunk) return chunk
  if (ridgeChunks.size > 120) ridgeChunks.clear()
  const layer = RIDGES[row]
  // The strip starts at the highest the hills can reach, not at the top of the screen.
  const top = snap(layer.base - layer.rise) - PX
  const canvas = document.createElement('canvas')
  canvas.width = CHUNK
  canvas.height = height - top
  const ctx = canvas.getContext('2d')
  ctx.translate(0, -top)
  for (let x = 0; x < CHUNK; x += PX) {
    const wx = ci * CHUNK + x
    const y = ridgeTop(layer, row, wx)
    ctx.fillStyle = layer.body
    ctx.fillRect(x, y, PX, height - y)
    // A lit rim, and lit cliff faces where the ground rises to the right.
    const prev = ridgeTop(layer, row, wx - PX)
    ctx.fillStyle = layer.crest
    ctx.fillRect(x, y, PX, Math.max(PX, prev - y))
    if (layer.strata) {
      ctx.fillStyle = layer.strata
      for (let sy = y + 9; sy < height; sy += 15) {
        if (noise(wx * 0.37 + sy) > 0.3) ctx.fillRect(x, sy, PX, PX)
      }
    } else if (layer.shape === 'dunes' && noise(wx * 0.91) > 0.8) {
      ctx.fillRect(x, y + 9 + Math.floor(noise(wx * 1.7) * 6) * PX, PX, PX)
    }
  }
  // Dusty haze over the farther rows, thicker toward their feet.
  if (layer.haze) {
    ctx.globalCompositeOperation = 'source-atop'
    const haze = ctx.createLinearGradient(0, top, 0, height)
    haze.addColorStop(0, 'rgba(210,90,60,0)')
    haze.addColorStop(1, `rgba(210,90,60,${layer.haze})`)
    ctx.fillStyle = haze
    ctx.fillRect(0, top, CHUNK, height - top)
  }
  chunk = { canvas, top }
  ridgeChunks.set(key, chunk)
  return chunk
}

let skyCache = null

// The sky and its clouds of coloured gas, painted once for each screen size.
function skyBackdrop(width, height) {
  if (skyCache && skyCache.width === width && skyCache.height === height) return skyCache
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, '#030208')
  sky.addColorStop(0.5, '#0c0719')
  sky.addColorStop(0.8, '#220d24')
  sky.addColorStop(1, '#3d1420')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, width, height)
  for (const n of NEBULAE) {
    const x = n.at * width
    const cloud = ctx.createRadialGradient(x, n.y, 0, x, n.y, n.r)
    cloud.addColorStop(0, `rgba(${n.color},${n.alpha})`)
    cloud.addColorStop(1, `rgba(${n.color},0)`)
    ctx.fillStyle = cloud
    ctx.fillRect(x - n.r, n.y - n.r, n.r * 2, n.r * 2)
  }
  skyCache = canvas
  return canvas
}

// cam: how far the scene has scrolled, in px. camY: how far the camera has
// risen (negative is up). time: seconds, for the twinkling.
export function drawMarsSky(ctx, { width, height, cam, camY = 0, time }) {
  ctx.drawImage(skyBackdrop(width, height), 0, 0, width, height)
  // When the camera rises, far things sink only a little and near ones more.
  const starDrop = Math.round(-camY * 0.05)
  const planetDrop = Math.round(-camY * 0.1)

  // Stars, all twinkling; a few bright ones have a cross of light.
  for (const layer of STAR_LAYERS) {
    const shift = cam * layer.speed
    for (let i = Math.floor(shift / layer.gap) - 1; i * layer.gap - shift < width; i += 1) {
      const n = noise(i * 3.3 + layer.seed)
      const x = Math.round(i * layer.gap - shift + noise(i * 7.7 + layer.seed) * (layer.gap - 3))
      const y = 3 + Math.floor(noise(i * 5.1 + layer.seed) * layer.rows) * PX + starDrop
      const twinkle = 0.5 + 0.5 * Math.sin(time * (1.2 + n * 2.5) + i)
      ctx.globalAlpha = layer.dim + twinkle * layer.glow
      ctx.fillStyle = n > 0.93 ? '#ffd9a8' : n < 0.1 ? '#bcd4ff' : '#ffffff'
      ctx.fillRect(x, y, layer.size, layer.size)
      if (layer.size === 3 && n > 0.9) {
        ctx.globalAlpha *= 0.45
        ctx.fillRect(x - 3, y, 3, 3)
        ctx.fillRect(x + 3, y, 3, 3)
        ctx.fillRect(x, y - 3, 3, 3)
        ctx.fillRect(x, y + 3, 3, 3)
      }
    }
  }

  // A shooting star every few seconds.
  const cycle = 6.5
  const k = Math.floor(time / cycle)
  const p = (time - k * cycle) / 0.7
  if (p < 1) {
    const sx = width * (0.2 + noise(k * 3.1) * 0.7)
    const sy = 12 + noise(k * 5.7) * 50 + starDrop
    ctx.fillStyle = '#ffffff'
    for (let j = 0; j < 12; j += 1) {
      const t = p - j * 0.025
      if (t < 0) break
      ctx.globalAlpha = (1 - p) * (1 - j / 12)
      ctx.fillRect(snap(sx - t * 260), snap(sy + t * 110), PX, PX)
    }
  }
  ctx.globalAlpha = 1

  // The planets drift slowest of all, and wrap round once they leave the screen.
  planetSprites ??= PLANETS.map(makePlanet)
  PLANETS.forEach((planet, i) => {
    if (planet.wide && width < WIDE) return
    const sprite = planetSprites[i]
    const size = sprite.width * PX
    const span = width + size + 120
    const x = Math.round((((planet.at * width + size / 2 - cam * planet.speed) % span) + span) % span) - size
    const y = Math.round(planet.y - size / 2) + planetDrop
    if (planet.air) {
      const air = ctx.createRadialGradient(x + size / 2, y + size / 2, size * 0.3, x + size / 2, y + size / 2, size * 0.85)
      air.addColorStop(0, `rgba(${planet.air},0.28)`)
      air.addColorStop(1, `rgba(${planet.air},0)`)
      ctx.fillStyle = air
      ctx.fillRect(x - size / 2, y - size / 2, size * 2, size * 2)
    }
    ctx.drawImage(sprite, x, y, size, size)
  })

  RIDGES.forEach((layer, row) => {
    const shift = cam * layer.speed
    for (let ci = Math.floor(shift / CHUNK); ci * CHUNK - shift < width; ci += 1) {
      const chunk = ridgeChunk(row, ci, height)
      ctx.drawImage(chunk.canvas, Math.round(ci * CHUNK - shift), chunk.top + Math.round(-camY * layer.lift))
    }
  })
}

// The lava along the bottom of the screen; the ground is drawn over it, so it
// shows only in the pits. surface: the y of its top.
export function drawLava(ctx, { width, height, surface, cam, time }) {
  const glow = ctx.createLinearGradient(0, surface - 80, 0, surface)
  glow.addColorStop(0, 'rgba(255,80,20,0)')
  glow.addColorStop(1, `rgba(255,80,20,${0.3 + 0.05 * Math.sin(time * 3)})`)
  ctx.fillStyle = glow
  ctx.fillRect(0, surface - 80, width, 80)

  ctx.fillStyle = '#b3200b'
  ctx.fillRect(0, surface, width, height - surface)
  for (let sx = Math.floor(cam / PX) * PX - cam; sx < width; sx += PX) {
    const wx = sx + cam
    const wave = Math.round(Math.sin(wx * 0.045 + time * 2.2) * 1.2 + Math.sin(wx * 0.11 - time * 1.4) * 0.8)
    const y = surface + wave * PX
    ctx.fillStyle = '#ff7a1a'
    ctx.fillRect(sx, y, PX, PX * 2)
    if (wave < 0) {
      ctx.fillStyle = '#ffd23f'
      ctx.fillRect(sx, y, PX, PX)
    }
    // Dark crust drifting along in the lava.
    const n = noise(Math.floor((wx + time * 12) / 9) * 3.7)
    if (n > 0.7) {
      ctx.fillStyle = '#7a1606'
      ctx.fillRect(sx, surface + 9 + Math.floor(n * 3) * PX, PX, PX)
    }
  }

  // Bubbles swell, then pop.
  for (let i = Math.floor(cam / 53); i * 53 - cam < width; i += 1) {
    const n = noise(i * 9.7)
    const phase = (time * (0.5 + n * 0.5) + n * 7) % 1.6
    const bx = snap(i * 53 + n * 40) - cam
    if (phase < 0.3) {
      ctx.fillStyle = '#ff9a2e'
      ctx.fillRect(bx, surface - PX, PX, PX)
    } else if (phase < 0.6) {
      ctx.fillStyle = '#ff9a2e'
      ctx.fillRect(bx - PX, surface - PX * 2, PX * 3, PX * 2)
      ctx.fillStyle = '#ffd23f'
      ctx.fillRect(bx, surface - PX * 2, PX, PX)
    } else if (phase < 0.78) {
      const t = (phase - 0.6) / 0.18
      ctx.globalAlpha = 1 - t
      ctx.fillStyle = '#ffd23f'
      ctx.fillRect(Math.round(bx - PX - t * 9), Math.round(surface - 6 - t * 12), PX, PX)
      ctx.fillRect(Math.round(bx + PX + t * 9), Math.round(surface - 6 - t * 12), PX, PX)
      ctx.fillRect(bx, Math.round(surface - 9 - t * 15), PX, PX)
      ctx.globalAlpha = 1
    }
  }
}

const SOIL = {
  dust: '#f0a26a',
  crust: '#c9592d',
  under: '#9a3d1f',
  body: '#7c2f19',
  strata: '#8f3a1e',
  deep: '#5c2113',
  litSide: '#a0431f',
  darkSide: '#4e1b0f',
  rock: '#a8472a',
  rockLit: '#cf6d40',
  rockDark: '#45170c'
}

const groundCache = new WeakMap()

// Draws one stretch of ground once: dusty red crust with pebbles and small
// craters, layers of rock, stones, and its sides where they show.
function makeGround(ground, height) {
  const { w, top } = ground
  const lip = PX * 2 // room above the top for pebbles and crater rims
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = height - top + lip
  const ctx = canvas.getContext('2d')
  const fill = (color, x, y, cw, ch) => {
    ctx.fillStyle = color
    ctx.fillRect(x, y, cw, ch)
  }
  const at = (y) => y - top + lip // screen y to canvas y
  const r = (k) => noise(ground.x * 0.0173 + k * 1.37)

  fill(SOIL.body, 0, lip, w, canvas.height - lip)
  // Layers of rock at fixed depths, so they line up from one step to the next.
  for (let x = 0; x < w; x += PX) {
    const wx = ground.x + x
    const deep = 222 + Math.floor(noise(wx * 0.37) * 3) * PX
    fill(SOIL.deep, x, at(deep), PX, height - deep)
    for (const band of [180, 198]) {
      if (band > top + 9 && noise(wx * 0.71 + band) > 0.3) {
        fill(SOIL.strata, x, at(band) + (noise(wx * 0.13 + band) > 0.8 ? PX : 0), PX, PX)
      }
    }
  }

  for (let i = 0; i < w / 36; i += 1) {
    const rx = PX + Math.floor((r(i * 3 + 1) * (w - 12)) / PX) * PX
    const ry = lip + 15 + Math.floor((r(i * 3 + 2) * (height - top - 30)) / PX) * PX
    fill(SOIL.rock, rx, ry, PX * 2, PX * 2)
    fill(SOIL.rockLit, rx, ry, PX, PX)
    fill(SOIL.rockDark, rx + PX, ry + PX, PX, PX)
  }

  fill(SOIL.crust, 0, lip, w, PX * 2)
  fill(SOIL.dust, 0, lip, w, PX)
  fill(SOIL.under, 0, lip + PX * 2, w, PX)
  for (let x = PX * 2; x < w - PX * 4; x += PX * 4) {
    const n = noise(ground.x * 0.07 + x * 0.53)
    if (n > 0.84) {
      // a small crater: a dip with raised rims
      fill(SOIL.under, x, lip, PX * 3, PX)
      fill(SOIL.crust, x - PX, lip - PX, PX, PX)
      fill(SOIL.crust, x + PX * 3, lip - PX, PX, PX)
      x += PX * 4
    } else if (n > 0.64) {
      // a pebble
      fill(SOIL.crust, x, lip - PX, PX * 2, PX)
      fill(SOIL.dust, x, lip - PX, PX, PX)
    }
  }

  // A side shows over a pit, or where it stands above the ground next to it.
  const side = (x, neighbourTop, color) => {
    if (neighbourTop != null && neighbourTop <= top) return
    const bottom = neighbourTop == null ? canvas.height : at(neighbourTop) + PX * 2
    fill(color, x, lip, PX, bottom - lip)
    fill(SOIL.dust, x, lip, PX, PX)
  }
  side(0, ground.leftTop, SOIL.litSide)
  side(w - PX, ground.rightTop, SOIL.darkSide)
  return canvas
}

// ground: { x, w, top, leftTop, rightTop }, where leftTop and rightTop are the
// tops of the ground right next to it, or null over a pit. x: its screen x.
export function drawMarsGround(ctx, ground, x, { height, lavaY, time }) {
  let canvas = groundCache.get(ground)
  if (!canvas) {
    canvas = makeGround(ground, height)
    groundCache.set(ground, canvas)
  }
  ctx.drawImage(canvas, x, ground.top - PX * 2)
  // The lava lights up the walls of a pit.
  const glow = 0.3 + 0.08 * Math.sin(time * 3 + ground.x)
  const from = lavaY - 24
  for (const [open, edge, inner] of [
    [ground.leftTop == null, x, x + PX],
    [ground.rightTop == null, x + ground.w - PX, x + ground.w - PX * 2]
  ]) {
    if (!open) continue
    ctx.fillStyle = `rgba(255,106,26,${glow})`
    ctx.fillRect(edge, from, PX, height - from)
    ctx.fillStyle = `rgba(255,106,26,${glow * 0.45})`
    ctx.fillRect(inner, from + 12, PX, height - from - 12)
  }
}
