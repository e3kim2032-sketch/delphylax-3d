import type { Shape, Vec } from './types'

export const DEG = Math.PI / 180

export const clamp = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v)

/** angle wrapped to (-π, π] */
export function wrap(a: number): number {
  const t = (a + Math.PI) % (2 * Math.PI)
  return (t < 0 ? t + 2 * Math.PI : t) - Math.PI
}

export const hypot = (x: number, y: number): number => Math.sqrt(x * x + y * y)

/** distance along a ray (origin o, unit direction d) to a circle, or null */
export function rayCircle(ox: number, oy: number, dx: number, dy: number, cx: number, cy: number, r: number): number | null {
  const fx = ox - cx
  const fy = oy - cy
  const b = fx * dx + fy * dy
  const c = fx * fx + fy * fy - r * r
  const disc = b * b - c
  if (disc < 0) return null
  const s = Math.sqrt(disc)
  const t1 = -b - s
  if (t1 > 1e-6) return t1
  const t2 = -b + s
  return t2 > 1e-6 && c > 0 ? t2 : c <= 0 ? 0 : null
}

/** distance along a ray to an axis-aligned rectangle (slab method), or null */
export function rayRect(ox: number, oy: number, dx: number, dy: number, x: number, y: number, w: number, h: number): number | null {
  let tmin = -Infinity
  let tmax = Infinity
  if (Math.abs(dx) < 1e-12) {
    if (ox < x || ox > x + w) return null
  } else {
    const a = (x - ox) / dx
    const b = (x + w - ox) / dx
    tmin = Math.max(tmin, Math.min(a, b))
    tmax = Math.min(tmax, Math.max(a, b))
  }
  if (Math.abs(dy) < 1e-12) {
    if (oy < y || oy > y + h) return null
  } else {
    const a = (y - oy) / dy
    const b = (y + h - oy) / dy
    tmin = Math.max(tmin, Math.min(a, b))
    tmax = Math.min(tmax, Math.max(a, b))
  }
  if (tmax < 0 || tmin > tmax) return null
  return tmin > 0 ? tmin : 0
}

export function rayShape(ox: number, oy: number, dx: number, dy: number, s: Shape): number | null {
  return s.type === 'circle' ? rayCircle(ox, oy, dx, dy, s.x, s.y, s.r) : rayRect(ox, oy, dx, dy, s.x, s.y, s.w, s.h)
}

/** distance from a point to a shape's surface (negative inside a circle, 0 inside a rect) */
export function pointShapeDistance(px: number, py: number, s: Shape): number {
  if (s.type === 'circle') return hypot(px - s.x, py - s.y) - s.r
  const cx = clamp(px, s.x, s.x + s.w)
  const cy = clamp(py, s.y, s.y + s.h)
  return hypot(px - cx, py - cy)
}

/** unit vector pointing from the shape toward the point (for pushing a boat out of contact) */
export function shapeNormal(px: number, py: number, s: Shape): Vec {
  let nx: number
  let ny: number
  if (s.type === 'circle') {
    nx = px - s.x
    ny = py - s.y
  } else {
    const cx = clamp(px, s.x, s.x + s.w)
    const cy = clamp(py, s.y, s.y + s.h)
    nx = px - cx
    ny = py - cy
    if (nx === 0 && ny === 0) {
      // inside the rectangle: push out through the nearest side
      const dl = px - s.x
      const dr = s.x + s.w - px
      const db = py - s.y
      const dt = s.y + s.h - py
      const m = Math.min(dl, dr, db, dt)
      if (m === dl) nx = -1
      else if (m === dr) nx = 1
      else if (m === db) ny = -1
      else ny = 1
    }
  }
  const len = hypot(nx, ny) || 1
  return { x: nx / len, y: ny / len }
}

/** is the straight line from a to b blocked by the shape? */
export function segmentBlocked(ax: number, ay: number, bx: number, by: number, s: Shape): boolean {
  const len = hypot(bx - ax, by - ay)
  if (len < 1e-9) return false
  const t = rayShape(ax, ay, (bx - ax) / len, (by - ay) / len, s)
  return t !== null && t > 0.05 && t < len - 0.05
}

/** closest point on segment ab to p, with the parameter along it (0..1) */
export function closestOnSegment(p: Vec, a: Vec, b: Vec): { x: number; y: number; t: number; d: number } {
  const abx = b.x - a.x
  const aby = b.y - a.y
  const len2 = abx * abx + aby * aby
  const t = len2 < 1e-12 ? 0 : clamp(((p.x - a.x) * abx + (p.y - a.y) * aby) / len2, 0, 1)
  const x = a.x + abx * t
  const y = a.y + aby * t
  return { x, y, t, d: hypot(p.x - x, p.y - y) }
}

export function shapeCenter(s: Shape): Vec {
  return s.type === 'circle' ? { x: s.x, y: s.y } : { x: s.x + s.w / 2, y: s.y + s.h / 2 }
}

export function moveShape(s: Shape, x: number, y: number): Shape {
  return s.type === 'circle' ? { ...s, x, y } : { ...s, x: x - s.w / 2, y: y - s.h / 2 }
}

export function pathLength(points: Vec[]): number {
  let L = 0
  for (let i = 1; i < points.length; i++) L += hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
  return L
}
