import { useEffect, useRef } from 'react'

/**
 * RAIN. A canvas of falling streaks, slanted by the wind. Dense, it is the opening of
 * the Robot page (the flood this boat is for starts as rain); thin, it keeps falling over
 * the hero. It draws only while it is on screen, and never with reduced motion.
 *
 * `count` is how many streaks at a window 1440 px wide (fewer on a narrow one).
 * `idle` is asked every frame: return true to stop drawing (the hero has scrolled away).
 */
/** how far the wind pushes it sideways: almost none, so it falls straight down */
const SLANT = 0.035
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

interface Drop {
  x: number
  y: number
  len: number
  v: number
  a: number
  w: number
  warm: boolean
}

export function Rain({ count = 260, className, idle }: { count?: number; className?: string; idle?: () => boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    const ctx = c?.getContext('2d')
    if (!c || !ctx || REDUCED) return
    let w = 0
    let h = 0
    let dpr = 1
    let drops: Drop[] = []
    const drop = (anywhere: boolean): Drop => ({
      x: Math.random() * (w * 1.25),
      y: anywhere ? Math.random() * h : -Math.random() * 200,
      len: 50 + Math.random() * 150,
      v: 950 + Math.random() * 1100,
      a: 0.07 + Math.random() * 0.38,
      w: 0.6 + Math.random() * 1.1,
      warm: Math.random() < 0.16,
    })
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      w = c.clientWidth
      h = c.clientHeight
      c.width = Math.round(w * dpr)
      c.height = Math.round(h * dpr)
      drops = Array.from({ length: Math.round(count * Math.max(0.35, w / 1440)) }, () => drop(true))
    }
    size()
    let raf = 0
    let last = performance.now()
    let cleared = true
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (idle?.()) {
        if (!cleared) ctx.clearRect(0, 0, c.width, c.height)
        cleared = true
        return
      }
      cleared = false
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.lineCap = 'round'
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i]
        d.y += d.v * dt
        d.x -= d.v * dt * SLANT
        if (d.y - d.len > h) drops[i] = drop(false)
        ctx.strokeStyle = d.warm ? `rgba(255,170,130,${d.a})` : `rgba(226,236,244,${d.a})`
        ctx.lineWidth = d.w
        ctx.beginPath()
        ctx.moveTo(d.x, d.y)
        ctx.lineTo(d.x + d.len * SLANT, d.y - d.len)
        ctx.stroke()
      }
    }
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', size)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', size)
    }
  }, [count, idle])
  return <canvas ref={ref} className={className} aria-hidden />
}
