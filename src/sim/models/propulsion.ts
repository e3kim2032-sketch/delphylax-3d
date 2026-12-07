import type { Assumptions } from '../assumptions'
import { DEG, clamp } from '../geometry'
import { V_FULL } from './battery'

/**
 * Differential-thrust propulsion for a twin-hull boat: two thrusters, one under each
 * hull; running one faster than the other steers it (documented).
 *
 * Thrust from a command: an ESC sets the motor's speed in proportion to command × pack
 * voltage, and a propeller's thrust grows with speed squared. So
 *     thrust share = (command × V / V_full)²
 * A low battery therefore gives less thrust for the same command.
 *
 * Speed through the water settles where thrust equals drag (drag grows with speed
 * squared): equal commands c give a speed of vmax × c × V / V_full. vmax is the team's
 * unmeasured hull-speed estimate. Every constant here is an assumption.
 */

export function thrustShare(cmd: number, vPack: number, reverseEff: number, strength = 1): number {
  const c = clamp(cmd, -1, 1) * Math.max(0, vPack / V_FULL)
  let t = Math.sign(c) * c * c * strength
  if (t < 0) t *= reverseEff
  return t
}

export interface HullState {
  x: number
  y: number
  psi: number
  /** speed through water along the heading, m/s */
  u: number
  /** yaw rate, rad/s (positive = turning left / anticlockwise) */
  r: number
}

/** advance the hull by dt. cx, cy is the water current (the boat is carried with it). */
export function stepHull(s: HullState, thrustL: number, thrustR: number, cx: number, cy: number, dt: number, a: Assumptions): { vx: number; vy: number } {
  const vmax = a.vmax
  const avg = (thrustL + thrustR) / 2
  const ratio = s.u / vmax
  s.u += (vmax / a.tauU) * (avg - ratio * Math.abs(ratio)) * dt

  // right thruster stronger -> turn left (anticlockwise, positive)
  const diff = clamp(thrustR - thrustL, -1, 1)
  const rTarget = a.yawFull * DEG * Math.sign(diff) * Math.sqrt(Math.abs(diff))
  s.r += (rTarget - s.r) * Math.min(1, dt / a.tauR)
  s.psi += s.r * dt

  const vx = s.u * Math.cos(s.psi) + cx
  const vy = s.u * Math.sin(s.psi) + cy
  s.x += vx * dt
  s.y += vy * dt
  return { vx, vy }
}
