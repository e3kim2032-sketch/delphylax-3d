import type { Assumptions } from '../assumptions'
import { DEG, clamp, closestOnSegment, hypot, wrap } from '../geometry'
import { Wander, type Rng } from '../rng'
import type { LidarReading, Mode, Vec } from '../types'
import { V_FULL } from './battery'

/**
 * The simulated controller.
 *
 * The real robot is driven by a person on a phone page; it does not drive itself. This
 * controller stands in for that person, plus the safety behaviours the team could add,
 * so every one of them is a proposal under test, not a feature of the robot:
 *   - follows a planned path with a look-ahead point, aiming upstream to cancel the
 *     current it has seen (as a person would, after watching the boat drift)
 *   - judges the boat's position and heading by eye, with error (no GPS is in use)
 *   - avoids obstacles with the LiDAR: it picks the heading nearest the path that is
 *     clear of every VALID echo by half the boat's width plus a margin, and slows for
 *     echoes in the corridor it is about to sweep. After an avoidance it rejoins the
 *     path gently for a few seconds, so the stern does not swing into what it just
 *     passed (it has no map and no position sensor, so it cannot remember where the
 *     obstacle was)
 *   - treats missing LiDAR data as UNKNOWN and slows down; it never treats it as clear
 *   - returns to launch when the estimated charge stays at or under the reserve for 5 s
 *   - holds station, asks for a Pod release and withdraws (Pod test)
 * Its commands travel over the WiFi link, so they arrive late or not at all.
 */

export interface ControlInput {
  t: number
  dt: number
  x: number
  y: number
  psi: number
  r: number
  sog: number
  /** the real current, which the operator learns by watching the drift */
  cx: number
  cy: number
  socEst: number
  vPack: number
  readings: LidarReading[] | null
  /** is the Pod's person confirmed by the detector */
  podTargetConfirmed: boolean
  linkOk: boolean
}

export interface ControlOutput {
  L: number
  R: number
  mode: Mode
  speedLimit: number
  /** the LiDAR data was missing and the controller slowed down for it */
  unknownSlow: boolean
  /** true while steering away from the path because of an echo */
  avoiding: boolean
  xte: number | null
  events: { severity: 'info' | 'warn' | 'critical'; kind: string; message: string }[]
  podRequest: boolean
}

export interface ControllerConfig {
  waypoints: Vec[]
  speed: number
  launch: Vec
  returnHome: boolean
  openLoop?: { cmdL: number; cmdR: number; duration: number }
  pod?: { holdPoint: Vec }
  night: boolean
}

/** after an avoidance, how long to stay parallel to the path, s */
const PERSIST = 4
/** candidate headings for avoidance, relative to the bow */
const CANDIDATES = Array.from({ length: 29 }, (_, i) => (-70 + i * 5) * DEG)
/** track error is only scored this far from a turn, m */
const TURN_ZONE = 3

export class Controller {
  private a: Assumptions
  private cfg: ControllerConfig
  mode: Mode
  private wp = 0
  private path: Vec[]
  private posErrX: Wander
  private posErrY: Wander
  private headErr: Wander
  private started = false
  private lowSince: number | null = null
  private cEstX = 0
  private cEstY = 0
  private integral = 0
  private holdGoodSince: number | null = null
  private podRequested = false
  private withdrawFrom: Vec | null = null
  private lastAvoidT = -Infinity
  private avoidSide = 0
  completedLength = 0
  readonly totalLength: number
  private segProgress = 0
  returnT: number | null = null

  constructor(rng: Rng, a: Assumptions, cfg: ControllerConfig, start: Vec) {
    this.a = a
    this.cfg = cfg
    this.path = [start, ...cfg.waypoints]
    const sigma = cfg.night ? a.operatorNoiseNight : a.operatorNoiseDay
    this.posErrX = new Wander(rng, sigma, 3)
    this.posErrY = new Wander(rng, sigma, 3)
    this.headErr = new Wander(rng, a.operatorHeadingNoise * DEG, 2)
    this.mode = cfg.openLoop ? 'open-loop' : 'follow'
    let L = 0
    for (let i = 1; i < this.path.length; i++) L += hypot(this.path[i].x - this.path[i - 1].x, this.path[i].y - this.path[i - 1].y)
    this.totalLength = L
  }

  /** share of the planned path completed, 0..1 */
  coverage(): number {
    return this.totalLength > 0 ? Math.min(1, (this.completedLength + this.segProgress) / this.totalLength) : 1
  }

  step(inp: ControlInput): ControlOutput {
    const a = this.a
    const out: ControlOutput = { L: 0, R: 0, mode: this.mode, speedLimit: 1, unknownSlow: false, avoiding: false, xte: null, events: [], podRequest: false }

    // the operator's view of the boat, with judgement error
    const px = inp.x + this.posErrX.step(inp.dt)
    const py = inp.y + this.posErrY.step(inp.dt)
    const psi = inp.psi + this.headErr.step(inp.dt)
    // the operator has watched the water before launch, then follows changes in the drift (6 s)
    if (!this.started) {
      this.started = true
      this.cEstX = inp.cx
      this.cEstY = inp.cy
    }
    const k = Math.min(1, inp.dt / 6)
    this.cEstX += (inp.cx - this.cEstX) * k
    this.cEstY += (inp.cy - this.cEstY) * k

    if (this.mode === 'complete' || this.mode === 'aborted' || this.mode === 'cutoff' || this.mode === 'idle') return out

    // ---- open loop: fixed commands, no correction ----
    if (this.mode === 'open-loop' && this.cfg.openLoop) {
      if (inp.t < this.cfg.openLoop.duration) {
        out.L = this.cfg.openLoop.cmdL
        out.R = this.cfg.openLoop.cmdR
        return out
      }
      this.mode = 'follow'
      out.events.push({ severity: 'info', kind: 'phase', message: 'Open-loop phase over: operator correction starts' })
      this.path = [{ x: inp.x, y: inp.y }, ...this.cfg.waypoints]
      this.wp = 0
      this.completedLength = 0
    }

    // ---- low-battery reserve (must hold for 5 s, so a burst of load does not trigger it) ----
    if (inp.socEst <= a.reserveSoc) this.lowSince ??= inp.t
    else this.lowSince = null
    if (this.cfg.returnHome && this.mode !== 'return' && this.lowSince !== null && inp.t - this.lowSince >= 5) {
      this.mode = 'return'
      this.returnT = inp.t
      this.path = [{ x: inp.x, y: inp.y }, this.cfg.launch]
      this.wp = 0
      out.events.push({ severity: 'warn', kind: 'return', message: `Estimated charge ${inp.socEst.toFixed(1)} % reached the ${a.reserveSoc} % reserve: search abandoned, returning to launch` })
    }

    // ---- desired velocity over ground ----
    let desVx = 0
    let desVy = 0
    let speed = this.cfg.speed
    let slowApproach = false
    if (this.mode === 'follow' || this.mode === 'return') {
      let a0 = this.path[this.wp]
      let a1 = this.path[this.wp + 1]
      if (!a1) {
        this.finish(inp, out)
        return out
      }
      let seen = closestOnSegment({ x: px, y: py }, a0, a1)
      if (hypot(a1.x - px, a1.y - py) < 1 || seen.t >= 0.999) {
        this.completedLength += hypot(a1.x - a0.x, a1.y - a0.y)
        this.segProgress = 0
        this.wp++
        a0 = this.path[this.wp]
        a1 = this.path[this.wp + 1]
        if (!a1) {
          this.finish(inp, out)
          return out
        }
        seen = closestOnSegment({ x: px, y: py }, a0, a1)
      }
      const segLen = hypot(a1.x - a0.x, a1.y - a0.y) || 1
      const truth = closestOnSegment({ x: inp.x, y: inp.y }, a0, a1)
      this.segProgress = truth.t * segLen
      // score track error only away from the turns at either end
      if (truth.t * segLen >= TURN_ZONE && (1 - truth.t) * segLen >= TURN_ZONE) out.xte = truth.d
      const toEnd = hypot(a1.x - px, a1.y - py)
      // look-ahead point 2 m further along the segment; just after an avoidance, 6 m, so the
      // boat rejoins the path gently instead of swinging its stern back into what it passed
      const ahead = inp.t - this.lastAvoidT < PERSIST ? 6 : 2
      const along = Math.min(segLen, seen.t * segLen + ahead)
      const lx = a0.x + ((a1.x - a0.x) * along) / segLen
      const ly = a0.y + ((a1.y - a0.y) * along) / segLen
      const last = !this.path[this.wp + 2]
      if (this.cfg.pod && last) {
        speed = Math.min(speed, Math.max(0.12, toEnd * 0.2))
        slowApproach = true
      }
      let dx = lx - px
      let dy = ly - py
      // just after an avoidance, do not turn back toward the side the obstacle was on: the
      // LiDAR only looks forward, so the obstacle is now beside the hull and unseen
      const pathDir = Math.atan2(a1.y - a0.y, a1.x - a0.x)
      if (inp.t - this.lastAvoidT < PERSIST && this.avoidSide !== 0 && Math.sign(wrap(Math.atan2(dy, dx) - pathDir)) === -this.avoidSide) {
        dx = Math.cos(pathDir)
        dy = Math.sin(pathDir)
      }
      const dist = hypot(dx, dy) || 1
      desVx = (dx / dist) * speed
      desVy = (dy / dist) * speed
    } else if (this.mode === 'hold' && this.cfg.pod) {
      const hp = this.cfg.pod.holdPoint
      desVx = clamp((hp.x - px) * 0.3, -0.18, 0.18)
      desVy = clamp((hp.y - py) * 0.3, -0.18, 0.18)
      const near = hypot(inp.x - hp.x, inp.y - hp.y) <= 0.8
      if (near && inp.sog <= 0.15 && inp.linkOk && inp.podTargetConfirmed) this.holdGoodSince ??= inp.t
      else this.holdGoodSince = null
      if (!this.podRequested && this.holdGoodSince !== null && inp.t - this.holdGoodSince >= 2) {
        this.podRequested = true
        out.podRequest = true
        out.events.push({ severity: 'info', kind: 'pod-request', message: 'Pod release requested: person confirmed, boat within 0.8 m of the hold point, speed ≤ 0.15 m/s for 2 s, link up' })
      }
    } else if (this.mode === 'withdraw' && this.withdrawFrom) {
      // move away upstream, against the current
      const cm = hypot(this.cEstX, this.cEstY)
      desVx = (cm > 0.02 ? -this.cEstX / cm : Math.cos(inp.psi)) * 0.35
      desVy = (cm > 0.02 ? -this.cEstY / cm : Math.sin(inp.psi)) * 0.35
      if (hypot(inp.x - this.withdrawFrom.x, inp.y - this.withdrawFrom.y) >= 3) {
        this.mode = 'complete'
        out.mode = 'complete'
        out.events.push({ severity: 'info', kind: 'withdraw', message: 'Withdrew 3 m from the release point' })
        return out
      }
    }

    // ---- LiDAR (valid readings only) ----
    // Avoidance works on the GROUND TRACK, not the bow: in a cross-current the boat crabs,
    // so it sweeps a wider corridor along a different line than its heading.
    let limit = 1
    let boxedIn = false
    if (inp.readings && inp.readings.length) {
      const n = inp.readings.length
      let valid = 0
      let frontal = 0
      let frontalValid = 0
      for (const b of inp.readings) {
        const ok = b.status !== 'unavailable'
        if (ok) valid++
        if (Math.abs(b.angle) <= 12 * DEG) {
          frontal++
          if (ok) frontalValid++
        }
      }
      const share = valid / n
      const frontShare = frontal ? frontalValid / frontal : share
      if (share < a.unknownThreshold || frontShare < a.unknownThreshold) {
        limit = Math.min(limit, a.unknownCrawl)
        out.unknownSlow = true
      }

      // echo points in the boat frame (origin at the hull's centre, x forward)
      const bow = a.hullLength / 2
      const pts: { f: number; s: number }[] = []
      for (const b of inp.readings) if (b.status === 'echo' && b.range !== null) pts.push({ f: bow + b.range * Math.cos(b.angle), s: b.range * Math.sin(b.angle) })
      const gSpeed = hypot(desVx, desVy)
      if (pts.length && this.mode !== 'withdraw' && gSpeed > 0.05) {
        const course = Math.atan2(desVy, desVx)
        // crab angle between where the bow points and where the boat goes
        const crab = Math.abs(wrap(Math.atan2(desVy - this.cEstY, desVx - this.cEstX) - course))
        const halfSwept = bow * Math.sin(Math.min(crab, 1.2)) + (a.beam / 2) * Math.cos(Math.min(crab, 1.2))
        const need = halfSwept + a.clearanceMargin
        const look = a.avoidDist + bow
        const blocked = (beta: number) => {
          const c = Math.cos(beta)
          const s = Math.sin(beta)
          for (const p of pts) {
            const along = p.f * c + p.s * s
            if (along > -bow && along < look && Math.abs(-p.f * s + p.s * c) < need) return true
          }
          return false
        }
        const want = clamp(wrap(course - psi), -80 * DEG, 80 * DEG)
        let chosen = want
        if (blocked(want)) {
          // floating debris drifts downstream, so pass on the upstream side when it is free
          const crossCurrent = -this.cEstX * Math.sin(psi) + this.cEstY * Math.cos(psi)
          const upstream = Math.abs(crossCurrent) > 0.02 ? -Math.sign(crossCurrent) : 0
          let best: number | null = null
          let bestCost = Infinity
          for (const c of CANDIDATES) {
            if (blocked(c)) continue
            const side = Math.sign(c - want)
            const cost = Math.abs(c - want) + (this.avoidSide !== 0 && side !== this.avoidSide ? 30 * DEG : 0) + (this.avoidSide === 0 && upstream !== 0 && side !== upstream ? 8 * DEG : 0)
            if (cost < bestCost) {
              bestCost = cost
              best = c
            }
          }
          if (best === null) {
            boxedIn = true
            chosen = this.freeSide(inp.readings) * 60 * DEG
          } else {
            this.avoidSide = Math.sign(best - want) || this.avoidSide || 1
            chosen = best
          }
          this.lastAvoidT = inp.t
          out.avoiding = true
          desVx = Math.cos(psi + chosen) * gSpeed
          desVy = Math.sin(psi + chosen) * gSpeed
        } else if (inp.t - this.lastAvoidT > PERSIST) this.avoidSide = 0
        // ease off for echoes near the corridor the boat is about to sweep. Not below 60 %:
        // a slow boat in a cross-current has to crab harder, which widens what it sweeps
        const gc = Math.cos(chosen)
        const gs = Math.sin(chosen)
        const corridor = need + 0.3
        for (const p of pts) {
          const along = p.f * gc + p.s * gs - bow
          if (along <= 0 || Math.abs(-p.f * gs + p.s * gc) >= corridor) continue
          if (along < a.avoidDist) limit = Math.min(limit, clamp(along / a.avoidDist, 0.6, 1))
        }
      }
    }
    out.speedLimit = limit
    // the limit slows progress over the ground; the boat still works against the current
    desVx *= boxedIn ? 0 : limit
    desVy *= boxedIn ? 0 : limit

    // water velocity needed = ground velocity wanted - current (as the operator judges it)
    const wx = desVx - this.cEstX
    const wy = desVy - this.cEstY
    let wSpeed = hypot(wx, wy)
    let headingWanted = wSpeed > 0.03 ? Math.atan2(wy, wx) : psi
    if ((this.mode === 'hold' || boxedIn) && wSpeed <= 0.05) {
      const cm = hypot(this.cEstX, this.cEstY)
      if (cm > 0.02) headingWanted = Math.atan2(-this.cEstY, -this.cEstX)
    }

    // ---- heading control: PI on heading error, damping on yaw rate ----
    const e = wrap(headingWanted - psi)
    const station = this.mode === 'hold' || this.mode === 'withdraw' || slowApproach
    if (station) this.integral = 0
    else this.integral = clamp(this.integral + e * inp.dt, -1.5, 1.5)
    let steer = 0.9 * e + 0.15 * this.integral - 0.25 * inp.r
    // throttle: water speed wanted → command, allowing for the pack voltage (seen as boat speed)
    wSpeed = Math.min(wSpeed, a.vmax)
    const vFactor = Math.max(0.5, inp.vPack / V_FULL)
    let base = clamp(wSpeed / (a.vmax * vFactor), 0, 1)
    const spin = station ? 0.8 : 1.2
    if (Math.abs(e) > spin) {
      // turn mostly on the spot
      base = station ? 0 : 0.12
      steer = Math.sign(e) * (station ? 0.35 : 0.55)
    } else {
      base *= Math.max(0.2, Math.cos(e))
    }
    out.L = clamp(base - steer, -1, 1)
    out.R = clamp(base + steer, -1, 1)
    out.mode = this.mode
    return out
  }

  /** the side (+1 left, -1 right) with more VALID free space; unavailable beams count as no space */
  private freeSide(readings: LidarReading[]): number {
    let left = 0
    let right = 0
    for (const b of readings) {
      const free = b.status === 'echo' ? (b.range ?? 0) : b.status === 'no-echo' ? this.a.lidarRange : 0
      if (b.angle > 0) left += free
      else if (b.angle < 0) right += free
    }
    return left >= right ? 1 : -1
  }

  private finish(inp: ControlInput, out: ControlOutput): void {
    if (this.mode === 'return') {
      this.mode = 'complete'
      out.events.push({ severity: 'info', kind: 'home', message: 'Back at the launch point' })
    } else if (this.cfg.pod) {
      this.mode = 'hold'
      out.events.push({ severity: 'info', kind: 'hold', message: 'At the hold point upstream of the person: holding station, facing into the current' })
    } else {
      this.mode = 'complete'
      out.events.push({ severity: 'info', kind: 'complete', message: `Planned path complete at t = ${inp.t.toFixed(1)} s` })
    }
    out.mode = this.mode
  }

  startWithdraw(from: Vec): void {
    this.mode = 'withdraw'
    this.withdrawFrom = from
  }

  stop(mode: Mode): void {
    this.mode = mode
  }
}
