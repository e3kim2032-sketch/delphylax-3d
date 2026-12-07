import type { Assumptions } from '../assumptions'
import { DEG, hypot, segmentBlocked, wrap } from '../geometry'
import type { Rng } from '../rng'
import type { HeatSource, HeatState, Obstacle, SimEvent } from '../types'

/**
 * Heat camera and a modelled person detector.
 *
 * What is real: the heat camera shows a live picture on the phone (bench-verified).
 * What is not: no detection program exists. The robot does not decide anything from the
 * heat picture today; a person looks at it. This file models a detector so its limits
 * can be studied before one is written.
 *
 * Per frame, for each heat source in the field of view with a clear line of sight:
 *   1. Pixel footprint: one pixel covers distance × (FOV / pixels) metres. A source smaller
 *      than one pixel is averaged with the water around it, which dilutes its contrast.
 *   2. Partial cover (debris over a person) shrinks the visible area and, through mixed
 *      pixels at its edge, lowers the apparent contrast.
 *   3. Contrast-to-noise ratio = apparent contrast / sqrt(NETD² + clutter²), plus
 *      frame-to-frame variation; a logistic curve turns it into an instant confidence,
 *      which is smoothed over frames.
 *   4. Shape: once the source is at least 2 pixels wide, its width and height-to-width
 *      ratio are measured (with noise) and compared with a person's head and shoulders.
 *      Unresolved sources keep a neutral shape score: a blob of one pixel cannot be
 *      called a person.
 * Decision rule: CONFIRMED needs high confidence held for a time AND a person-like shape
 * seen at least once. REJECTED needs a resolved shape that is clearly not a person.
 * Everything else is a CANDIDATE (needs a closer look) or nothing.
 *
 * The detector never sees ground truth. The evaluation compares its decisions with the
 * truth afterwards and counts false positives separately from real detections.
 */

export interface HeatTrack {
  conf: number
  shape: number
  resolved: boolean
  state: HeatState
  latched: boolean
  highSince: number | null
  lowShapeSince: number | null
  firstCandidateT: number | null
  firstCandidateRange: number | null
  confirmT: number | null
  confirmRange: number | null
  rejectT: number | null
  maxConf: number
  candidateTime: number
  range: number | null
  inView: boolean
}

export class HeatCamera {
  private rng: Rng
  private a: Assumptions
  private clutter: number
  readonly tracks: HeatTrack[]

  constructor(rng: Rng, a: Assumptions, ambient: 'day' | 'night', count: number) {
    this.rng = rng
    this.a = a
    this.clutter = ambient === 'night' ? a.clutterNight : a.clutterDay
    this.tracks = Array.from({ length: count }, () => ({
      conf: 0,
      shape: 0.5,
      resolved: false,
      state: 'none' as HeatState,
      latched: false,
      highSince: null,
      lowShapeSince: null,
      firstCandidateT: null,
      firstCandidateRange: null,
      confirmT: null,
      confirmRange: null,
      rejectT: null,
      maxConf: 0,
      candidateTime: 0,
      range: null,
      inView: false,
    }))
  }

  frame(t: number, dtFrame: number, camX: number, camY: number, psi: number, sources: HeatSource[], positions: { x: number; y: number }[], obstacles: Obstacle[], events: SimEvent[]): void {
    const a = this.a
    const half = (a.fovDeg * DEG) / 2
    const pix = (a.fovDeg * DEG) / Math.max(1, a.resX)
    const sigma = Math.sqrt(a.netd * a.netd + this.clutter * this.clutter)
    sources.forEach((src, i) => {
      const tr = this.tracks[i]
      const p = positions[i]
      const dx = p.x - camX
      const dy = p.y - camY
      const d = hypot(dx, dy)
      const bearing = wrap(Math.atan2(dy, dx) - psi)
      tr.inView = Math.abs(bearing) <= half && d > 0.3 && d < 40 && !obstacles.some((o) => segmentBlocked(camX, camY, p.x, p.y, o.shape))
      tr.range = tr.inView ? d : null
      if (!tr.inView) {
        tr.conf *= 0.85
        tr.highSince = null
      } else {
        const fp = d * pix
        const wv = src.width * Math.sqrt(src.visible)
        const hv = src.height * Math.sqrt(src.visible)
        const nPx = (wv / fp) * (hv / fp)
        const apparent = src.dT * (0.6 + 0.4 * src.visible) * Math.min(1, nPx)
        const snr = apparent / sigma + 0.5 * this.rng.normal()
        const inst = 1 / (1 + Math.exp(-(snr - a.snr50) / 0.6))
        tr.conf += 0.35 * (inst - tr.conf)
        if (wv / fp >= 2) {
          const wm = wv * (1 + 0.1 * this.rng.normal())
          const am = (hv / wv) * (1 + 0.12 * this.rng.normal())
          const zw = (wm - a.humanWidth) / (0.5 * a.humanWidth)
          const za = (am - a.humanAspect) / (0.4 * a.humanAspect)
          const inst2 = Math.exp(-0.5 * zw * zw) * Math.exp(-0.5 * za * za)
          tr.shape += 0.4 * (inst2 - tr.shape)
          tr.resolved = true
        }
      }
      tr.maxConf = Math.max(tr.maxConf, tr.conf)

      if (tr.latched) return
      const wasCandidate = tr.state === 'candidate'
      tr.state = tr.conf >= 0.5 ? 'candidate' : 'none'
      if (tr.state === 'candidate') {
        tr.candidateTime += dtFrame
        if (!wasCandidate && tr.firstCandidateT === null) {
          tr.firstCandidateT = t
          tr.firstCandidateRange = tr.range
          events.push({ t, severity: 'info', kind: 'heat-candidate', message: `Heat candidate ${src.id} at ${fmtRange(tr.range)}, confidence ${tr.conf.toFixed(2)}: needs a closer look` })
        }
      }
      // confirm: confidence held high and a person-like shape seen
      if (tr.inView && tr.conf >= a.confirmConf) tr.highSince ??= t
      else tr.highSince = null
      if (tr.highSince !== null && t - tr.highSince >= a.confirmHold && tr.resolved && tr.shape >= 0.6) {
        tr.state = 'confirmed'
        tr.latched = true
        tr.confirmT = t
        tr.confirmRange = tr.range
        const truth = src.kind === 'human' ? '' : ` FALSE POSITIVE: ground truth is ${src.label.toLowerCase()}`
        events.push({
          t,
          severity: src.kind === 'human' ? 'info' : 'critical',
          kind: src.kind === 'human' ? 'heat-confirmed' : 'heat-false-positive',
          message: `Person confirmed (${src.id}) at ${fmtRange(tr.range)}, confidence ${tr.conf.toFixed(2)}.${truth}`,
        })
        return
      }
      // reject: resolved, clearly not person-shaped, while still looking at it
      if (tr.inView && tr.resolved && tr.conf >= 0.5 && tr.shape <= 0.35) tr.lowShapeSince ??= t
      else if (tr.shape > 0.35) tr.lowShapeSince = null
      if (tr.lowShapeSince !== null && t - tr.lowShapeSince >= a.confirmHold) {
        tr.state = 'rejected'
        tr.latched = true
        tr.rejectT = t
        const truth = src.kind === 'human' ? ' MISSED PERSON: ground truth is a simulated person' : ''
        events.push({
          t,
          severity: src.kind === 'human' ? 'critical' : 'info',
          kind: src.kind === 'human' ? 'heat-false-negative' : 'heat-rejected',
          message: `Warm source ${src.id} rejected: shape is not person-like (shape score ${tr.shape.toFixed(2)}).${truth}`,
        })
      }
    })
  }

  /** what the detector would show on the phone: the most confident source in view */
  readout(): { conf: number; label: string } {
    let best = -1
    for (let i = 0; i < this.tracks.length; i++) {
      const tr = this.tracks[i]
      if (tr.inView && (best < 0 || tr.conf > this.tracks[best].conf)) best = i
    }
    if (best < 0) return { conf: 0, label: 'Nothing warm in view' }
    const tr = this.tracks[best]
    const label =
      tr.state === 'confirmed' ? 'Person confirmed' : tr.state === 'rejected' ? 'Warm object, not a person' : tr.state === 'candidate' ? 'Candidate: unconfirmed' : 'Below threshold'
    return { conf: tr.conf, label }
  }
}

function fmtRange(r: number | null): string {
  return r === null ? 'unknown range' : `${r.toFixed(1)} m`
}
