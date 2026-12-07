import { CLAIMS, PROOF_STAMPS, PROOF_STAMP_ORDER, type Claim } from '../data/status'
import { t, type Text } from '../data/text'

/**
 * What the simulator knows about the real hardware. Status words, dates and evidence come
 * from the site's one status file (src/data/status.ts), so the simulator and the site can
 * never disagree. This file only adds how the simulator treats each part.
 */

export const INTEGRITY_LABEL = 'SYNTHETIC SIMULATION — NOT PHYSICALLY VERIFIED'

export interface HardwareItem {
  claimId: string
  /** how the simulator treats it ('' when there is nothing to add) */
  simRole: string
}

export const HARDWARE: HardwareItem[] = [
  { claimId: 'thrusters', simRole: 'Thrust comes from the speed and turn-rate assumptions.' },
  { claimId: 'phone', simRole: 'A WiFi link that loses and delays packets with distance.' },
  { claimId: 'heat-camera', simRole: 'A modelled picture and person detector.' },
  { claimId: 'lights', simRole: 'Extra power draw at night.' },
  { claimId: 'lidar', simRole: 'A forward scan. A missing reading shows as unavailable, never as a distance.' },
  { claimId: 'pod-drop', simRole: 'Experiment 14 only.' },
  { claimId: 'pod-glow', simRole: 'Not modelled.' },
  { claimId: 'battery', simRole: 'A 3-cell lithium-polymer curve with an editable run time.' },
  { claimId: 'gps', simRole: 'Not used. The operator judges position by eye.' },
  { claimId: 'camera', simRole: 'Not modelled.' },
  { claimId: 'leak', simRole: 'Not modelled.' },
  { claimId: 'sonar', simRole: 'Both modelled: the forward one echoes what is under the surface ahead, as a distance with no direction; the down one reads the depth. Their range, beam and ping rate are assumptions.' },
  { claimId: 'tilt', simRole: 'No roll or pitch input and no tip-over stop: a safety limitation of every run.' },
  { claimId: 'water-test', simRole: '' },
  { claimId: 'floats', simRole: 'Modelled upright. Stability and roll are not modelled.' },
  { claimId: 'drives', simRole: 'Top speed is the team’s 1.2 m/s hull-speed estimate (editable).' },
]

export interface HardwareStatus extends HardwareItem {
  feature: string
  stampLabel: string
  stamp: Claim['stamp']
  date: string
  evidence: string
  /** tested on the real robot: its stamp says it was seen working or measured (none of it in water) */
  tested: boolean
}

/**
 * The status file's stamps that mean a real test: seen working, or measured. On Dec 5, 2026
 * the file renamed BENCH ("Works on the bench") to WORKS; both are listed, so the simulator
 * reads whichever the file has. Nothing else counts, and the word comes from the file.
 */
const TESTED_STAMPS = new Set<string>(['WORKS', 'BENCH', 'MEASURED'])
/** stamps for what the robot cannot do (LIMIT since Dec 5, 2026; REMOVED before) */
const LIMIT_STAMPS = new Set<string>(['LIMIT', 'REMOVED'])

const byId = new Map(CLAIMS.map((c) => [c.id, c]))

export const HARDWARE_STATUS: HardwareStatus[] = HARDWARE.flatMap((h) => {
  const c = byId.get(h.claimId)
  if (!c) return []
  return [{ ...h, feature: t(c.feature), stampLabel: t(PROOF_STAMPS[c.stamp].label), stamp: c.stamp, date: c.date, evidence: t(c.evidence), tested: TESTED_STAMPS.has(c.stamp) }]
})

export function hardwareFor(ids: string[]): HardwareStatus[] {
  return ids.flatMap((id) => HARDWARE_STATUS.filter((h) => h.claimId === id))
}

/**
 * The parts grouped by their stamp, in the status file's own order and words (the plural
 * heading where the file has one). The tone only colours the group's rule.
 */
export const HARDWARE_BY_STAMP: { stamp: string; heading: string; tone: 'good' | 'limit' | 'next'; items: HardwareStatus[] }[] = PROOF_STAMP_ORDER.flatMap((stamp) => {
  const items = HARDWARE_STATUS.filter((h) => h.stamp === stamp)
  if (!items.length) return []
  const kind = PROOF_STAMPS[stamp] as { label: Text; group?: Text }
  const tone = TESTED_STAMPS.has(stamp) ? 'good' : LIMIT_STAMPS.has(stamp) ? 'limit' : 'next'
  return [{ stamp, heading: t(kind.group ?? kind.label), tone, items }]
})

/** limitations that apply to every run, worded from the status file */
export function commonLimitations(): string[] {
  const tilt = byId.get('tilt')
  return [
    `Safety: no tip-over protection. ${tilt ? t(tilt.evidence) : 'The tilt sensor was removed.'} Roll and pitch are not modelled.`,
    'The simulated operator does not steer by the sonar: its echoes are logged and shown, not acted on.',
    'The controller models a person driving from the phone, plus a failsafe, return on low charge and obstacle avoidance, none of which is in the robot’s current program.',
    'No position sensor is in use (GPS disconnected). Positions and drift are the simulator’s own ground truth.',
    'Model constants are the editable assumptions; the hull length and the 11.1 V, 3-cell pack are documented.',
  ]
}
