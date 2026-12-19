import { useEffect, useRef } from 'react'

// Distances in px, time in seconds, tilt in degrees.
const GRAVITY = 3200
const BOUNCE = 0.38 // share of the speed kept after hitting the floor
const REST_SPEED = 90 // slower than this at the floor, the card stops bouncing
const ROCK = 0.03 // tilt speed given by an impact, per px/s of impact speed
const SPRING = 140 // pulls the tilt back to level
const DAMPING = 9
const STAGGER = 0.09 // gap between cards that come into view together
const FADE = 0.12

// Each slot keeps its place in the layout; its first child is what falls.
// The observer watches the slot, so the falling card's transform does not move what it sees.
function createFallIn() {
  const bodies = new Map()
  let observer = null
  let frame = 0
  let last = 0

  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function draw(body) {
    const card = body.card
    card.style.transform = `translate3d(0, ${body.y.toFixed(2)}px, 0) rotate(${body.tilt.toFixed(3)}deg)`
    card.style.opacity = body.time < FADE ? String(body.time / FADE) : ''
  }

  function rest(body) {
    const card = body.card
    card.style.transform = ''
    card.style.transformOrigin = ''
    card.style.willChange = ''
    card.style.opacity = ''
    body.state = 'resting'
  }

  function step(body, dt) {
    if (body.wait > 0) {
      body.wait -= dt
      return
    }
    body.time += dt

    if (!body.landed) {
      body.vy += GRAVITY * dt
      body.y += body.vy * dt
      if (body.y >= 0) {
        const impact = body.vy
        body.y = 0
        body.spin += body.side * impact * ROCK
        if (impact < REST_SPEED) {
          body.vy = 0
          body.landed = true
        } else {
          body.vy = -impact * BOUNCE
          body.side = -body.side
        }
      }
    }

    body.spin += (-SPRING * body.tilt - DAMPING * body.spin) * dt
    body.tilt += body.spin * dt

    if (body.landed && Math.abs(body.tilt) < 0.05 && Math.abs(body.spin) < 0.5) {
      rest(body)
    } else {
      draw(body)
    }
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    let moving = false
    for (const body of bodies.values()) {
      if (body.state !== 'falling') continue
      step(body, dt)
      if (body.state === 'falling') moving = true
    }
    frame = moving ? requestAnimationFrame(tick) : 0
  }

  function drop(body, delay) {
    const card = body.card
    const side = Math.random() < 0.5 ? -1 : 1
    Object.assign(body, {
      state: 'falling',
      wait: delay,
      time: 0,
      y: -(220 + Math.random() * 140),
      vy: 0,
      landed: false,
      side,
      tilt: side * (3 + Math.random() * 6),
      spin: 0
    })
    card.style.transformOrigin = '50% 100%'
    card.style.willChange = 'transform, opacity'
    card.style.transform = `translate3d(0, ${body.y}px, 0) rotate(${body.tilt}deg)`
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  function onIntersect(entries) {
    const sorted = [...entries].sort(
      (a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left
    )
    let order = 0
    for (const entry of sorted) {
      const body = bodies.get(entry.target)
      if (!body || body.state !== 'waiting') continue
      if (entry.isIntersecting) {
        observer.unobserve(entry.target)
        drop(body, order++ * STAGGER)
      } else if (entry.boundingClientRect.bottom < 0) {
        // Already scrolled past (the page opened lower down): show it in place.
        observer.unobserve(entry.target)
        rest(body)
      }
    }
  }

  function register(slot) {
    const card = slot.firstElementChild
    if (!card || reducedMotion()) return
    if (!observer) observer = new IntersectionObserver(onIntersect, { rootMargin: '0px 0px -10% 0px' })
    card.style.opacity = '0'
    bodies.set(slot, { card, state: 'waiting' })
    observer.observe(slot)
  }

  function unregister(slot) {
    const body = bodies.get(slot)
    if (!body) return
    observer?.unobserve(slot)
    bodies.delete(slot)
    rest(body)
  }

  return {
    ref(slot) {
      if (!slot) return undefined
      register(slot)
      return () => unregister(slot)
    },
    dispose() {
      observer?.disconnect()
      observer = null
      cancelAnimationFrame(frame)
      frame = 0
      // Never leave a card hidden or mid-air.
      for (const body of bodies.values()) rest(body)
      bodies.clear()
    }
  }
}

// Returns a ref for grid slots: each slot's first child falls into place, with
// gravity and a couple of bounces, the first time the slot scrolls into view.
export default function useFallIn() {
  const fallIn = useRef(null)
  if (!fallIn.current) fallIn.current = createFallIn()
  useEffect(() => () => fallIn.current.dispose(), [])
  return fallIn.current.ref
}
