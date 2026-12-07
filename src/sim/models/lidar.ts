import type { Assumptions } from '../assumptions'
import { DEG, pointShapeDistance, rayShape } from '../geometry'
import type { Rng } from '../rng'
import type { LidarReading, Obstacle } from '../types'

/**
 * Forward LiDAR. The real LiDAR has arrived and has not been tested, so its scan pattern,
 * range and failure behaviour are all assumptions.
 *
 * Each beam reading is one of three things, and they are never mixed up:
 *   echo         a valid return: there is something at `range`
 *   no-echo      a valid scan with nothing within maximum range: known clear to that range
 *   unavailable  no valid reading (dropout, spray, a specular water surface): UNKNOWN
 * An unavailable reading is not a measurement, neither of an obstacle nor of clear water.
 *
 * Missing readings come in bursts (a two-state Gilbert-Elliott model): in the good state
 * nearly every beam is valid, in the bad state most are missing. The two transition
 * rates are set so the long-run share of valid readings equals the experiment's
 * availability and bursts last `burst` seconds on average.
 */

const GOOD_VALID = 0.985
const BAD_VALID = 0.1

export class Lidar {
  private rng: Rng
  private a: Assumptions
  private bad = false
  private pGoodToBad: number
  private pBadToGood: number
  readonly angles: number[]

  constructor(rng: Rng, a: Assumptions, availability: number, burst: number) {
    this.rng = rng
    this.a = a
    const n = Math.max(1, Math.round(a.lidarBeams))
    const span = a.lidarSpanDeg * DEG
    this.angles = n === 1 ? [0] : Array.from({ length: n }, (_, i) => -span / 2 + (span * i) / (n - 1))
    const dt = 1 / a.lidarRate
    const target = Math.min(GOOD_VALID, Math.max(BAD_VALID, availability))
    const piBad = (GOOD_VALID - target) / (GOOD_VALID - BAD_VALID)
    this.pBadToGood = Math.min(1, dt / Math.max(dt, burst))
    this.pGoodToBad = piBad >= 1 ? 1 : Math.min(1, (this.pBadToGood * piBad) / (1 - piBad))
    this.bad = rng.chance(piBad)
  }

  scan(x: number, y: number, psi: number, obstacles: Obstacle[]): LidarReading[] {
    this.bad = this.bad ? !this.rng.chance(this.pBadToGood) : this.rng.chance(this.pGoodToBad)
    const pValid = this.bad ? BAD_VALID : GOOD_VALID
    // only obstacles that could be within range
    const near = obstacles.filter((o) => pointShapeDistance(x, y, o.shape) <= this.a.lidarRange)
    return this.angles.map((angle) => {
      const valid = this.rng.chance(pValid)
      if (!valid) return { angle, status: 'unavailable', range: null, hitId: null }
      const dx = Math.cos(psi + angle)
      const dy = Math.sin(psi + angle)
      let best = Infinity
      let hitId: string | null = null
      for (const o of near) {
        const d = rayShape(x, y, dx, dy, o.shape)
        if (d !== null && d < best) {
          best = d
          hitId = o.id
        }
      }
      if (best > this.a.lidarRange) return { angle, status: 'no-echo', range: null, hitId: null }
      const noisy = Math.max(0.05, best + this.rng.normal() * (this.a.lidarNoise + 0.005 * best))
      return { angle, status: 'echo', range: noisy, hitId }
    })
  }
}
