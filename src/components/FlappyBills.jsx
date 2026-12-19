import { useCallback, useEffect, useRef, useState } from 'react'
import { drawNightCity } from './nightCity.js'

const TRACK_HEIGHT = 256
const PLAYER_SIZE = 46
const PLAYER_X = 64
const HIT_PAD = 8
const FLY_FORCE = 7.6
const GRAVITY = 0.52
const MIN_CLEARANCE = PLAYER_SIZE + 42
const STREET = 6 // the lit street along the bottom; touching it ends the run
const COIN_SIZE = 21
const COIN_VALUE = 5
const COIN_CHANCE = 0.45
const HIGH_SCORE_KEY = 'flappy-bills-best'
const BLOCK_COLORS = ['#ffb703', '#fb8500', '#ff6608', '#ff006e', '#06d6a0', '#3a86ff']
const TRAIL_COLORS = ['#06d6a0', '#ffd166']

const COIN = [
  '..yyy..',
  '.yYYYy.',
  'yYWYYYy',
  'yYWYYYy',
  'yYYYYoy',
  '.yYYoy.',
  '..yyy..'
]
const COIN_COLORS = { y: '#b07d0a', Y: '#ffcc33', W: '#fff4c2', o: '#e09f00' }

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

function makeCoin() {
  const canvas = document.createElement('canvas')
  canvas.width = COIN[0].length
  canvas.height = COIN.length
  const ctx = canvas.getContext('2d')
  COIN.forEach((row, y) => {
    for (let x = 0; x < row.length; x += 1) {
      if (row[x] === '.') continue
      ctx.fillStyle = COIN_COLORS[row[x]]
      ctx.fillRect(x, y, 1, 1)
    }
  })
  return canvas
}

function newState(playerY, velocity, isStarted) {
  return {
    playerY,
    velocity,
    obstacles: [],
    coins: [],
    particles: [],
    distance: 0,
    time: 0,
    score: 0,
    isStarted,
    isGameOver: false
  }
}

// Particles: x from the left, y up from the bottom, speeds in px per 60 fps frame.
function burst(state, x, y, count, colors, speed) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const v = speed * (0.4 + Math.random() * 0.6)
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * v,
      vy: Math.sin(angle) * v,
      life: 1,
      decay: 0.022 + Math.random() * 0.02,
      color: colors[i % colors.length],
      size: Math.random() < 0.3 ? 4 : 3
    })
  }
}

function stepParticles(particles, dtFrames) {
  for (const p of particles) {
    p.x += p.vx * dtFrames
    p.y += p.vy * dtFrames
    if (!p.text) p.vy -= 0.06 * dtFrames
    p.life -= p.decay * dtFrames
  }
  return particles.filter((p) => p.life > 0)
}

function drawScene(ctx, { width, height, dpr, state, coin }) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = false
  drawNightCity(ctx, { width, height, groundY: height - STREET, cam: state.distance, time: state.time })

  ctx.fillStyle = '#ff6608'
  ctx.fillRect(0, height - STREET, width, STREET)
  ctx.fillStyle = '#ffb703'
  ctx.fillRect(0, height - STREET, width, 3)

  // Coins spin by narrowing and widening.
  for (const c of state.coins) {
    const spin = Math.abs(Math.cos(state.time * 4 + c.id))
    const w = Math.max(3, Math.round((COIN_SIZE * spin) / 3) * 3)
    ctx.drawImage(coin, Math.round(c.x + (COIN_SIZE - w) / 2), Math.round(height - c.y - COIN_SIZE), w, COIN_SIZE)
  }

  ctx.font = '700 13px Roboto, sans-serif'
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life))
    ctx.fillStyle = p.color
    if (p.text) ctx.fillText(p.text, Math.round(p.x), Math.round(height - p.y))
    else ctx.fillRect(Math.round(p.x), Math.round(height - p.y), p.size, p.size)
  }
  ctx.globalAlpha = 1
}

function FlappyBills({ tabs }) {
  const [started, setStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [score, setScore] = useState(0)
  const [highScore, setHighScore] = useState(readHighScore)
  const [obstacles, setObstacles] = useState([])
  const frameRef = useRef(null)
  const trackRef = useRef(null)
  const canvasRef = useRef(null)
  const coinRef = useRef(null)
  const sizeRef = useRef({ width: 760, height: TRACK_HEIGHT, dpr: 1 })
  const playerRef = useRef(null)
  const obstacleRefs = useRef(new Map())
  const rafRef = useRef(0)
  const fxRef = useRef(0)
  const lastFrameRef = useRef(null)
  const scoreTickRef = useRef(0)
  const idRef = useRef(0)
  const highScoreRef = useRef(highScore)
  const hoverRef = useRef(false)
  const stateRef = useRef(newState(Math.floor(TRACK_HEIGHT * 0.48), 0, false))

  highScoreRef.current = highScore

  const applyPlayer = (y, velocity) => {
    const el = playerRef.current
    if (!el) return
    const tilt = Math.max(-20, Math.min(26, -velocity * 2.3))
    el.style.transform = `translate3d(0, ${-y}px, 0) rotate(${tilt}deg)`
  }

  const paint = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (!coinRef.current) coinRef.current = makeCoin()
    const { width, height, dpr } = sizeRef.current
    drawScene(canvas.getContext('2d'), { width, height, dpr, state: stateRef.current, coin: coinRef.current })
  }, [])

  // After a crash, let the sparks fly out and fade before the scene stands still.
  const runEffects = useCallback(() => {
    cancelAnimationFrame(fxRef.current)
    let last = null
    const tick = (now) => {
      const state = stateRef.current
      if (state.isStarted) return
      const dtFrames = last === null ? 0 : Math.min(50, now - last) / (1000 / 60)
      last = now
      state.time += dtFrames / 60
      state.particles = stepParticles(state.particles, dtFrames)
      paint()
      if (state.particles.length) fxRef.current = requestAnimationFrame(tick)
    }
    fxRef.current = requestAnimationFrame(tick)
  }, [paint])

  const shake = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    frameRef.current?.animate(
      [
        { transform: 'translate(0, 0)' },
        { transform: 'translate(-6px, 2px)' },
        { transform: 'translate(5px, -2px)' },
        { transform: 'translate(-3px, 1px)' },
        { transform: 'translate(0, 0)' }
      ],
      { duration: 320, easing: 'ease-out' }
    )
  }, [])

  useEffect(() => {
    applyPlayer(stateRef.current.playerY, 0)
    const measure = () => {
      const canvas = canvasRef.current
      const track = trackRef.current
      if (!canvas || !track) return
      const width = track.clientWidth || 760
      const height = track.clientHeight || TRACK_HEIGHT
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { width, height, dpr }
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      paint()
    }
    measure()
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('resize', measure)
      cancelAnimationFrame(fxRef.current)
    }
  }, [paint])

  const resetGame = useCallback(() => {
    const height = trackRef.current?.clientHeight || TRACK_HEIGHT
    const startY = Math.floor(height * 0.48)
    cancelAnimationFrame(fxRef.current)
    obstacleRefs.current.clear()
    idRef.current = 0
    stateRef.current = newState(startY, 2.2, true)
    setStarted(true)
    setGameOver(false)
    setScore(0)
    setObstacles([])
    applyPlayer(startY, 2.2)
    paint()
  }, [paint])

  const fly = useCallback(() => {
    const state = stateRef.current
    if (!state.isStarted || state.isGameOver) return
    state.velocity = FLY_FORCE
    for (let i = 0; i < 4; i += 1) {
      state.particles.push({
        x: PLAYER_X + 6,
        y: state.playerY + PLAYER_SIZE * 0.45 + (Math.random() - 0.5) * 12,
        vx: -(1.6 + Math.random() * 2),
        vy: (Math.random() - 0.5) * 1.2 - 0.6,
        life: 1,
        decay: 0.035,
        color: TRAIL_COLORS[i % TRAIL_COLORS.length],
        size: 3
      })
    }
  }, [])

  const onPointerDown = useCallback((event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    event.preventDefault()
    const state = stateRef.current
    if (!state.isStarted || state.isGameOver) {
      resetGame()
      return
    }
    fly()
  }, [fly, resetGame])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.code !== 'Space' && event.code !== 'ArrowUp') return
      const state = stateRef.current
      if (state.isStarted && !state.isGameOver) {
        event.preventDefault()
        fly()
        return
      }
      if (!hoverRef.current) return
      event.preventDefault()
      resetGame()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [fly, resetGame])

  useEffect(() => {
    if (!started || gameOver) return undefined

    const overlaps = (a, b) => (
      a.left < b.right && a.right > b.left && a.bottom < b.top && a.top > b.bottom
    )

    let trackHeight = TRACK_HEIGHT
    let trackWidth = 760
    const measure = () => {
      const el = trackRef.current
      if (!el) return
      trackHeight = el.clientHeight || TRACK_HEIGHT
      trackWidth = el.clientWidth || 760
    }
    measure()
    window.addEventListener('resize', measure)

    const loop = (now) => {
      const state = stateRef.current
      if (!state.isStarted || state.isGameOver) return

      const lastNow = lastFrameRef.current ?? now
      const dtFrames = Math.min(50, Math.max(0, now - lastNow)) / (1000 / 60)
      lastFrameRef.current = now
      const speed = 5.1 + Math.min(3.4, Math.floor(state.score / 14) * 0.32)
      state.distance += speed * dtFrames
      state.time += dtFrames / 60

      state.playerY += state.velocity * dtFrames
      state.velocity -= GRAVITY * dtFrames

      const maxPlayerY = Math.max(trackHeight - PLAYER_SIZE, 0)
      if (state.playerY > maxPlayerY) {
        state.playerY = maxPlayerY
        state.velocity = Math.min(state.velocity, -1.15)
      }
      if (state.playerY <= 0) {
        state.playerY = 0
        state.isGameOver = true
      }

      const last = state.obstacles[state.obstacles.length - 1]
      const spawnGap = Math.max(168, 228 - Math.min(52, state.score * 0.22))
      let didSpawn = false

      if (!last || last.x < trackWidth - spawnGap) {
        let position = Math.random() < 0.5 ? 'bottom' : 'top'
        let maxHeight = Math.floor(trackHeight * 0.5)
        if (last && last.x > trackWidth - 280) {
          if (last.position === position) position = position === 'top' ? 'bottom' : 'top'
          maxHeight = Math.max(24, trackHeight - last.height - MIN_CLEARANCE)
        }
        const isTall = Math.random() < 0.3 && maxHeight > 44
        const height = isTall
          ? Math.floor(maxHeight * (0.7 + Math.random() * 0.28))
          : 22 + Math.floor(Math.random() * Math.min(20, Math.max(8, maxHeight - 22)))
        const width = isTall ? 28 + Math.floor(Math.random() * 14) : 24 + Math.floor(Math.random() * 12)
        const id = idRef.current++
        const x = trackWidth + width
        state.obstacles.push({
          id,
          x,
          width,
          height,
          position,
          passed: false,
          color: BLOCK_COLORS[id % BLOCK_COLORS.length]
        })
        // A coin halfway to the next block, where the whole height is open.
        if (Math.random() < COIN_CHANCE) {
          state.coins.push({
            id,
            x: x + width + (spawnGap - COIN_SIZE) / 2,
            y: Math.floor(trackHeight * (0.25 + Math.random() * 0.45))
          })
        }
        didSpawn = true
      }

      const previousLength = state.obstacles.length
      for (let i = 0; i < state.obstacles.length; i += 1) {
        const obstacle = state.obstacles[i]
        obstacle.x -= speed * dtFrames
        if (!obstacle.passed && obstacle.x + obstacle.width < PLAYER_X) {
          obstacle.passed = true
          state.score += 1
        }
      }
      state.obstacles = state.obstacles.filter((obstacle) => obstacle.x + obstacle.width > -12)
      const didRemove = state.obstacles.length !== previousLength

      const playerRect = {
        left: PLAYER_X + HIT_PAD,
        right: PLAYER_X + PLAYER_SIZE - HIT_PAD,
        bottom: state.playerY + HIT_PAD,
        top: state.playerY + PLAYER_SIZE - HIT_PAD
      }

      state.coins = state.coins.filter((coin) => {
        coin.x -= speed * dtFrames
        const taken = coin.x < playerRect.right + 4 && coin.x + COIN_SIZE > playerRect.left - 4 &&
          coin.y < playerRect.top + 4 && coin.y + COIN_SIZE > playerRect.bottom - 4
        if (taken && !state.isGameOver) {
          state.score += COIN_VALUE
          burst(state, coin.x + COIN_SIZE / 2, coin.y + COIN_SIZE / 2, 10, ['#ffcc33', '#fff4c2', '#e09f00'], 3)
          state.particles.push({ text: `+${COIN_VALUE}`, x: coin.x, y: coin.y + COIN_SIZE + 6, vx: 0, vy: 0.7, life: 1, decay: 0.02, color: '#ffd166' })
          return false
        }
        return coin.x + COIN_SIZE > -10
      })
      state.particles = stepParticles(state.particles, dtFrames)

      if (!state.isGameOver) {
        for (let i = 0; i < state.obstacles.length; i += 1) {
          const obstacle = state.obstacles[i]
          const obstacleRect = {
            left: obstacle.x,
            right: obstacle.x + obstacle.width,
            bottom: obstacle.position === 'top' ? trackHeight - obstacle.height : 0,
            top: obstacle.position === 'top' ? trackHeight : obstacle.height
          }
          if (overlaps(playerRect, obstacleRect)) {
            state.isGameOver = true
            break
          }
        }
      }

      if (state.isGameOver) {
        state.isStarted = false
        burst(state, PLAYER_X + PLAYER_SIZE / 2, state.playerY + PLAYER_SIZE / 2, 24, ['#06d6a0', '#ffd166', '#ffffff', '#04a77d'], 4.5)
        shake()
        runEffects()
        setGameOver(true)
        setStarted(false)
        const finalScore = Math.floor(state.score)
        setScore(finalScore)
        if (finalScore > highScoreRef.current) {
          highScoreRef.current = finalScore
          setHighScore(finalScore)
          writeHighScore(finalScore)
        }
        return
      }

      state.score += 0.045 * dtFrames
      applyPlayer(state.playerY, state.velocity)

      for (let i = 0; i < state.obstacles.length; i += 1) {
        const obstacle = state.obstacles[i]
        const el = obstacleRefs.current.get(obstacle.id)
        if (el) el.style.transform = `translate3d(${obstacle.x}px, 0, 0)`
      }
      paint()

      if (now - scoreTickRef.current > 120) {
        setScore(Math.floor(state.score))
        scoreTickRef.current = now
      }
      if (didSpawn || didRemove) setObstacles(state.obstacles.slice())
      rafRef.current = requestAnimationFrame(loop)
    }

    lastFrameRef.current = null
    scoreTickRef.current = 0
    rafRef.current = requestAnimationFrame(loop)

    return () => {
      window.removeEventListener('resize', measure)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [started, gameOver, paint, runEffects, shake])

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
        ref={frameRef}
        className="relative mt-4 border border-white/15"
        onMouseEnter={() => { hoverRef.current = true }}
        onMouseLeave={() => { hoverRef.current = false }}
      >
        <div
          ref={trackRef}
          className="relative h-64 cursor-pointer select-none overflow-hidden touch-none"
          onPointerDown={onPointerDown}
          role="button"
          tabIndex={0}
          aria-label="Flappy Bills. Tap, click, or press Space to fly."
        >
          <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" aria-hidden="true" />
          <div
            ref={playerRef}
            className="absolute bottom-0 left-16 h-[46px] w-[46px]"
          >
            <img
              src="/site/money.webp"
              alt=""
              className="h-full w-full object-contain"
              style={{ filter: 'drop-shadow(0 0 6px rgba(6, 214, 160, 0.55))' }}
              draggable="false"
            />
          </div>
          {obstacles.map((obstacle) => (
            <div
              key={obstacle.id}
              ref={(el) => {
                if (el) obstacleRefs.current.set(obstacle.id, el)
                else obstacleRefs.current.delete(obstacle.id)
              }}
              className={`absolute ${obstacle.position === 'top' ? 'top-0' : 'bottom-0'}`}
              style={{
                width: `${obstacle.width}px`,
                height: `${obstacle.height}px`,
                backgroundColor: obstacle.color,
                backgroundImage: 'repeating-linear-gradient(180deg, transparent 0 9px, rgba(0, 0, 0, 0.16) 9px 12px)',
                boxShadow: `inset 3px 3px 0 rgba(255, 255, 255, 0.38), inset -3px -3px 0 rgba(0, 0, 0, 0.3), 0 0 14px ${obstacle.color}66`,
                transform: `translate3d(${obstacle.x}px, 0, 0)`
              }}
            />
          ))}
          {!started && (
            <div className="absolute inset-0 flex items-center justify-center bg-ink/40 px-6 text-center text-sm font-medium tracking-wide text-white">
              {gameOver ? `Game over. Score ${score}` : 'Click or Space to fly'}
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 md:hidden">
        <button
          type="button"
          onPointerDown={onPointerDown}
          className="btn w-full touch-none select-none"
        >
          TAP HERE
        </button>
      </div>
    </>
  )
}

export default FlappyBills
