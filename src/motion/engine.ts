import gsap from 'gsap'

/**
 * ONE damped motion loop for the page and the 3D scene.
 *
 * Everything that moves on its own reads the same few numbers, updated once per frame on
 * the ticker the smooth scroll already runs on (the 3D scene shares that frame):
 *
 *   y, vel      the smooth scroll position and its speed
 *   px, py      the pointer, damped, from -1 to 1 across the window
 *   cx, cy      the pointer in pixels, damped a little (the cursor ring)
 *   hero        0 at the top of the page, 1 once the hero has scrolled away
 *
 * From those it moves:
 *   [data-part="a" | "b"]   the two halves of the name, which part as the hero scrolls away
 *   [data-lax="0.06"]       parallax: an element drifts against the scroll by that fraction
 *   LAX_SELECTORS           the same, for elements whose markup this file does not own
 *   [data-marquee]          the ribbon: it drifts, and speeds up with the scroll
 *   [data-hscroll]          a section that scrolls sideways: it stays put on screen while its
 *                           [data-hscroll-track] slides across (wide screens only; elsewhere,
 *                           and without this loop, the same content is a plain list)
 *   MAGNETS                 links and buttons lean towards the pointer when it is near
 *   .cursor-ring            a ring that follows the pointer and opens over anything clickable
 *
 * It never starts with reduced motion, and the ring and the magnets are only for a mouse.
 * Nothing here is needed to read or use the page.
 */
export const motion = {
  on: false,
  y: 0,
  vel: 0,
  px: 0,
  py: 0,
  cx: -100,
  cy: -100,
  hero: 0,
}

/** elements that get parallax without an attribute: [selector, fraction] */
const LAX_SELECTORS: [string, number][] = [['main h2', 0.05]]
/** elements that lean towards the pointer */
const MAGNETS = '.hero-link, .site-tab, .hud-sections button, header .btn-secondary'
/** anything the cursor ring opens over */
const CLICKABLE = 'a, button, summary, input, select, [role="button"], [role="tab"]'
/** how far the two halves of the name travel, as a share of the window's width */
const PART = 0.3

interface Lax {
  el: HTMLElement
  f: number
  mid: number
}
interface HScroll {
  el: HTMLElement
  track: HTMLElement
  top: number
  travel: number
}
interface Magnet {
  el: HTMLElement
  x: number
  y: number
}

export function startMotion(scroll: () => { y: number; v: number }): () => void {
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  let raw = { x: window.innerWidth / 2, y: window.innerHeight / 2, seen: false }
  let lax: Lax[] = []
  let magnets: Magnet[] = []
  let hs: HScroll[] = []
  let parts: HTMLElement[] = []
  let heroH = window.innerHeight
  let track: HTMLElement | null = null
  let half = 0
  let mx = 0
  let dir = 1
  let over = false

  // the ring
  let ring: HTMLElement | null = null
  let ringScale = 1
  if (mouse) {
    ring = document.createElement('div')
    ring.className = 'cursor-ring'
    ring.setAttribute('aria-hidden', 'true')
    document.body.appendChild(ring)
  }

  const measure = () => {
    const y = window.scrollY
    lax = []
    const add = (el: HTMLElement, f: number) => {
      el.style.translate = ''
      const r = el.getBoundingClientRect()
      lax.push({ el, f, mid: r.top + y + r.height / 2 })
    }
    document.querySelectorAll<HTMLElement>('[data-lax]').forEach((el) => add(el, parseFloat(el.dataset.lax || '0') || 0))
    for (const [sel, f] of LAX_SELECTORS) document.querySelectorAll<HTMLElement>(sel).forEach((el) => add(el, f))
    // sideways sections: tall enough to scroll through, as far as the track is wider than the window
    hs = []
    document.querySelectorAll<HTMLElement>('[data-hscroll]').forEach((el) => {
      const track = el.querySelector<HTMLElement>('[data-hscroll-track]')
      if (!track) return
      if (window.innerWidth < 900) {
        delete el.dataset.hon
        el.style.height = ''
        track.style.transform = ''
        return
      }
      el.dataset.hon = '1'
      const travel = Math.max(0, track.scrollWidth - window.innerWidth)
      const tall = `${window.innerHeight + travel}px`
      if (el.style.height !== tall) el.style.height = tall
      hs.push({ el, track, top: el.getBoundingClientRect().top + y, travel })
    })
    parts = [...document.querySelectorAll<HTMLElement>('[data-part]')]
    heroH = document.getElementById('hero')?.offsetHeight || window.innerHeight
    track = document.querySelector<HTMLElement>('[data-marquee]')
    half = track ? track.scrollWidth / 2 : 0
    magnets = mouse ? [...document.querySelectorAll<HTMLElement>(MAGNETS)].map((el) => ({ el, x: 0, y: 0 })) : []
  }

  const onMove = (e: PointerEvent) => {
    raw = { x: e.clientX, y: e.clientY, seen: true }
    over = !!(e.target as Element | null)?.closest?.(CLICKABLE)
  }
  const onLeave = () => {
    raw.seen = false
  }

  const frame = (_t: number, deltaMs: number) => {
    const dt = Math.min(0.05, deltaMs / 1000)
    const w = window.innerWidth
    const h = window.innerHeight
    const s = scroll()
    motion.y = s.y
    motion.vel += (s.v * 60 - motion.vel) * (1 - Math.exp(-dt * 8))
    const kp = 1 - Math.exp(-dt * 6)
    motion.px += ((raw.x / w) * 2 - 1 - motion.px) * kp
    motion.py += ((raw.y / h) * 2 - 1 - motion.py) * kp
    const kc = 1 - Math.exp(-dt * 16)
    motion.cx += (raw.x - motion.cx) * kc
    motion.cy += (raw.y - motion.cy) * kc
    motion.hero = Math.min(1, Math.max(0, motion.y / (heroH * 0.85)))

    // the name parts: one half to the left, the other to the right
    if (parts.length) {
      const d = motion.hero * w * PART
      for (const el of parts) {
        el.style.transform = `translate3d(${(el.dataset.part === 'a' ? -d : d).toFixed(1)}px,0,0)`
        el.style.opacity = String(Math.max(0, 1 - motion.hero * 1.7).toFixed(3))
      }
    }

    // parallax, only for what is near the window
    const mid = motion.y + h / 2
    for (const l of lax) {
      const off = l.mid - mid
      if (off > h || off < -h) continue
      l.el.style.translate = `0 ${(off * l.f).toFixed(1)}px`
    }

    // sideways sections slide as the page scrolls through them
    for (const s of hs) {
      const p = s.travel > 0 ? Math.min(1, Math.max(0, (motion.y - s.top) / s.travel)) : 0
      s.track.style.transform = `translate3d(${(-p * s.travel).toFixed(1)}px,0,0)`
    }

    // the ribbon drifts, and runs with the scroll
    if (track && half > 0) {
      if (motion.vel > 30) dir = 1
      else if (motion.vel < -30) dir = -1
      mx += (46 + Math.min(1400, Math.abs(motion.vel)) * 0.85) * dir * dt
      mx = ((mx % half) + half) % half
      track.style.transform = `translate3d(${(-mx).toFixed(1)}px,0,0)`
    }

    if (mouse) {
      // links and buttons lean towards a pointer that is close
      for (const m of magnets) {
        const r = m.el.getBoundingClientRect()
        if (r.bottom < -40 || r.top > h + 40) continue
        const dx = raw.x - (r.left + r.width / 2 - m.x)
        const dy = raw.y - (r.top + r.height / 2 - m.y)
        const near = raw.seen && Math.abs(dx) < r.width / 2 + 28 && Math.abs(dy) < r.height / 2 + 22
        const tx = near ? dx * 0.22 : 0
        const ty = near ? dy * 0.3 : 0
        const km = 1 - Math.exp(-dt * 12)
        m.x += (tx - m.x) * km
        m.y += (ty - m.y) * km
        m.el.style.translate = Math.abs(m.x) + Math.abs(m.y) < 0.05 ? '' : `${m.x.toFixed(2)}px ${m.y.toFixed(2)}px`
      }
      if (ring) {
        ringScale += ((over ? 1.9 : 1) - ringScale) * (1 - Math.exp(-dt * 14))
        ring.style.transform = `translate3d(${motion.cx.toFixed(1)}px,${motion.cy.toFixed(1)}px,0) translate(-50%,-50%) scale(${ringScale.toFixed(3)})`
        ring.dataset.on = raw.seen ? '1' : '0'
        ring.dataset.over = over ? '1' : '0'
      }
    }
  }

  measure()
  motion.on = true
  document.documentElement.dataset.motion = 'on'
  window.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  window.addEventListener('resize', measure)
  // the page grows and shrinks (rows open, fonts arrive): measure again when it does
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => measure()) : null
  ro?.observe(document.body)
  gsap.ticker.add(frame)

  return () => {
    gsap.ticker.remove(frame)
    ro?.disconnect()
    window.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('resize', measure)
    ring?.remove()
    for (const l of lax) l.el.style.translate = ''
    for (const m of magnets) m.el.style.translate = ''
    for (const el of parts) {
      el.style.transform = ''
      el.style.opacity = ''
    }
    if (track) track.style.transform = ''
    for (const s of hs) {
      delete s.el.dataset.hon
      s.el.style.height = ''
      s.track.style.transform = ''
    }
    motion.on = false
    delete document.documentElement.dataset.motion
  }
}
