/**
 * Controlled variability. Nothing in the simulator calls Math.random: every random draw
 * comes from a seeded generator, and each subsystem (WiFi, LiDAR, heat camera, operator)
 * has its own stream derived from the run seed. Changing how one subsystem draws numbers
 * therefore never shifts the numbers another subsystem sees.
 */

/** FNV-1a mixed with a finaliser: a stable 32-bit seed for (run seed, subsystem name). */
export function deriveSeed(seed: number, salt: string): number {
  let h = (2166136261 ^ (seed >>> 0)) >>> 0
  for (let i = 0; i < salt.length; i++) {
    h ^= salt.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  h ^= h >>> 15
  return h >>> 0
}

/** mulberry32: small, fast, good enough for simulation noise, and identical on every platform. */
export class Rng {
  private state: number
  private spare: number | null = null

  constructor(seed: number) {
    this.state = seed >>> 0 || 0x9e3779b9
  }

  /** uniform in [0, 1) */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0
    let t = this.state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  /** standard normal (Box-Muller, the second value is kept for the next call) */
  normal(): number {
    if (this.spare !== null) {
      const s = this.spare
      this.spare = null
      return s
    }
    let u = 0
    while (u <= 1e-12) u = this.next()
    const v = this.next()
    const mag = Math.sqrt(-2 * Math.log(u))
    this.spare = mag * Math.sin(2 * Math.PI * v)
    return mag * Math.cos(2 * Math.PI * v)
  }

  chance(p: number): boolean {
    return this.next() < p
  }

  /** exponential with the given mean */
  exponential(mean: number): number {
    return -mean * Math.log(1 - this.next())
  }
}

/**
 * Ornstein-Uhlenbeck process: noise that wanders and drifts back to zero with time
 * constant `tau`, with long-run standard deviation `sigma`. Used for an operator's
 * judgement of where the boat is, and for slow WiFi fading.
 */
export class Wander {
  private rng: Rng
  private sigma: number
  private tau: number
  value = 0

  constructor(rng: Rng, sigma: number, tau: number) {
    this.rng = rng
    this.sigma = sigma
    this.tau = tau
  }

  step(dt: number): number {
    const a = Math.exp(-dt / this.tau)
    this.value = a * this.value + this.sigma * Math.sqrt(1 - a * a) * this.rng.normal()
    return this.value
  }
}
