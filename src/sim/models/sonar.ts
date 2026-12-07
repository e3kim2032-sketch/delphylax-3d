import type { Assumptions } from '../assumptions'
import { DEG, pointShapeDistance, rayShape } from '../geometry'
import type { Rng } from '../rng'
import type { Obstacle, Shape, SonarReading, SubmergedHazard } from '../types'

/**
 * The two SEN0599 sonars (Eddie, Dec 7, 2026): one points forward under the water, one
 * points down for depth. On the real robot their readings show on the phone page; their
 * range, beam width, ping rate, noise and how often a ping comes back empty are
 * assumptions here.
 *
 * Forward: one level cone straight ahead, under the surface. It echoes the nearest thing in
 * the cone within range: a submerged hazard, or the part under the water of debris,
 * vehicles and walls. It gives a distance, not a direction. The bottom is not an echo.
 * Down: the water depth under the hull.
 *
 * A forward ping is an echo, no echo within range, or no reading. A ping with no reading
 * is never treated as clear water.
 */

/** rays fanned across the forward cone to find the nearest thing inside it */
const RAYS = 7

export class Sonar {
  private rng: Rng
  private a: Assumptions
  private angles: number[]

  constructor(rng: Rng, a: Assumptions) {
    this.rng = rng
    this.a = a
    const half = (a.sonarBeamDeg * DEG) / 2
    this.angles = Array.from({ length: RAYS }, (_, i) => -half + (2 * half * i) / (RAYS - 1))
  }

  /** forward ping from the bow at (x, y), heading psi */
  ahead(x: number, y: number, psi: number, obstacles: Obstacle[], submerged: SubmergedHazard[]): SonarReading {
    if (!this.rng.chance(this.a.sonarValid)) return { status: 'unavailable', range: null, hitId: null }
    const range = this.a.sonarRange
    const targets: { id: string; shape: Shape }[] = [
      ...submerged.map((s) => ({ id: s.id, shape: { type: 'circle', x: s.x, y: s.y, r: s.r } as Shape })),
      ...obstacles.map((o) => ({ id: o.id, shape: o.shape })),
    ].filter((o) => pointShapeDistance(x, y, o.shape) <= range)
    let best = Infinity
    let hitId: string | null = null
    for (const angle of this.angles) {
      const dx = Math.cos(psi + angle)
      const dy = Math.sin(psi + angle)
      for (const o of targets) {
        const d = rayShape(x, y, dx, dy, o.shape)
        if (d !== null && d < best) {
          best = d
          hitId = o.id
        }
      }
    }
    if (best > range) return { status: 'no-echo', range: null, hitId: null }
    return { status: 'echo', range: Math.max(0.05, best + this.rng.normal() * this.a.sonarNoise), hitId }
  }

  /** down ping: the water depth under the hull, or null when the ping gives no reading */
  depth(trueDepth: number): number | null {
    if (!this.rng.chance(this.a.sonarValid)) return null
    return Math.max(0.05, trueDepth + this.rng.normal() * this.a.sonarNoise)
  }
}
