import type { Assumptions } from '../assumptions'

/**
 * Battery model for the robot's 3-cell lithium pack (11.1 V nominal: documented).
 *
 * The open-circuit curve below is a generic lithium-polymer curve, not a measurement of
 * this pack. Capacity is never used directly: the charge falls at a rate set by the
 * "run time at full throttle" assumption, because the real run time has not been measured.
 *
 * Two charge figures are kept apart on purpose:
 *   soc     the simulator's own state of charge (the robot cannot know it)
 *   socEst  what a controller could estimate from the loaded pack voltage, correcting for
 *           part of the sag (the sagComp assumption). Under load the voltage sags, and on
 *           the flat middle of the curve a small sag reads as a large drop in charge. The
 *           controller only ever sees socEst.
 */

export const CELLS = 3
/** a full pack at rest: 4.2 V per cell */
export const V_FULL = 4.2 * CELLS

/** generic LiPo open-circuit voltage per cell against state of charge (%) */
const OCV: [number, number][] = [
  [0, 3.3],
  [5, 3.55],
  [10, 3.68],
  [15, 3.72],
  [20, 3.74],
  [30, 3.77],
  [40, 3.8],
  [50, 3.84],
  [60, 3.88],
  [70, 3.94],
  [80, 4.01],
  [90, 4.09],
  [100, 4.2],
]

export function cellVoltage(soc: number): number {
  if (soc <= 0) return OCV[0][1]
  if (soc >= 100) return OCV[OCV.length - 1][1]
  for (let i = 1; i < OCV.length; i++) {
    const [s1, v1] = OCV[i]
    if (soc <= s1) {
      const [s0, v0] = OCV[i - 1]
      return v0 + ((soc - s0) / (s1 - s0)) * (v1 - v0)
    }
  }
  return OCV[OCV.length - 1][1]
}

export function socFromCell(v: number): number {
  if (v <= OCV[0][1]) return 0
  if (v >= OCV[OCV.length - 1][1]) return 100
  for (let i = 1; i < OCV.length; i++) {
    const [s1, v1] = OCV[i]
    if (v <= v1) {
      const [s0, v0] = OCV[i - 1]
      return s0 + ((v - v0) / (v1 - v0)) * (s1 - s0)
    }
  }
  return 100
}

/**
 * Power drawn, as a share of "full throttle" (both thrusters at 100 % plus the
 * electronics). Propeller power grows with thrust to the power 1.5.
 */
export function powerShare(thrustL: number, thrustR: number, lightsOn: boolean, a: Assumptions): { total: number; lights: number } {
  const elec = a.electronicsShare / 100
  const lights = lightsOn ? a.lightsShare / 100 : 0
  const thr = 0.5 * (Math.abs(thrustL) ** 1.5 + Math.abs(thrustR) ** 1.5)
  const full = 1 + elec
  return { total: (elec + lights + thr) / full, lights: lights / full }
}

export class Battery {
  soc: number
  vPack: number
  /** smoothed loaded-voltage estimate, as a controller would filter it */
  socEst: number
  private a: Assumptions
  private lowTime = 0
  cutoff = false

  constructor(soc: number, a: Assumptions) {
    this.a = a
    this.soc = soc
    this.vPack = cellVoltage(soc) * CELLS
    this.socEst = soc
  }

  /** advance by dt with the given power share; returns the pack voltage */
  step(dt: number, share: number): number {
    this.soc = Math.max(0, this.soc - (100 * share * dt) / (this.a.enduranceFull * 60))
    this.vPack = cellVoltage(this.soc) * CELLS - this.a.sagFull * share
    // the estimate adds back the share of the sag it corrects for, then filters (3 s)
    const raw = socFromCell((this.vPack + this.a.sagComp * this.a.sagFull * share) / CELLS)
    this.socEst += (raw - this.socEst) * Math.min(1, dt / 3)
    if (this.vPack < this.a.lvcCell * CELLS) this.lowTime += dt
    else this.lowTime = 0
    if (this.lowTime > 0.5) this.cutoff = true
    return this.vPack
  }
}
