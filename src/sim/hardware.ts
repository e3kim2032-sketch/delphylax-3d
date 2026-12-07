import { CLAIMS, PROOF_STAMPS, type Claim } from '../data/status'
import { t } from '../data/text'

/**
 * What the simulator knows about the real hardware. Status words, dates and evidence come
 * from the site's one status file (src/data/status.ts), so the simulator and the site can
 * never disagree. This file only adds how the simulator treats each part.
 */

export const INTEGRITY_LABEL = 'SYNTHETIC SIMULATION — NOT PHYSICALLY VERIFIED'

export type HardwareGroup = 'verified' | 'unverified' | 'unavailable' | 'untested'

export const HARDWARE_GROUPS: { id: HardwareGroup; title: string; note: string }[] = [
  { id: 'verified', title: 'Verified bench capabilities', note: 'Seen working on the bench. Nothing has been in water.' },
  { id: 'unverified', title: 'Unverified hardware', note: 'Bought or planned, not tested, not built or not switched on.' },
  { id: 'unavailable', title: 'Non-operational or removed', note: 'Absent from every experiment. Each one is a stated limitation.' },
  { id: 'untested', title: 'Not physically verified', note: 'Performance claims with no water test behind them.' },
]

export interface HardwareItem {
  claimId: string
  group: HardwareGroup
  /** how the simulator treats it */
  simRole: string
  /** the short tag printed next to it */
  tag: string
}

export const HARDWARE: HardwareItem[] = [
  { claimId: 'thrusters', group: 'verified', tag: 'Bench-verified', simRole: 'Modelled from assumptions. Spinning was verified on the bench; thrust has never been measured.' },
  { claimId: 'phone', group: 'verified', tag: 'Bench-verified', simRole: 'Modelled as a WiFi link that loses and delays packets. Range, loss and latency have never been measured.' },
  { claimId: 'heat-camera', group: 'verified', tag: 'Bench-verified', simRole: 'Picture and detector are modelled. The camera shows a live picture; no detection program exists.' },
  { claimId: 'lights', group: 'verified', tag: 'Bench-verified', simRole: 'Searchlights and red and green strips. Modelled only as extra power draw at night.' },
  { claimId: 'lidar', group: 'unverified', tag: 'Received, not tested', simRole: 'Modelled as a forward scan that can return no reading. Missing readings are shown as unavailable, never as a distance.' },
  { claimId: 'pod-drop', group: 'unverified', tag: 'Not built', simRole: 'Experiment 14 only. The release is a placeholder: SIMULATED AND UNVERIFIED.' },
  { claimId: 'pod-glow', group: 'unverified', tag: 'Not seen working', simRole: 'Not modelled.' },
  { claimId: 'battery', group: 'unverified', tag: 'Run time unmeasured', simRole: 'Generic lithium-polymer curve with an assumed run time. The 3-cell, 11.1 V pack is documented.' },
  { claimId: 'gps', group: 'unverified', tag: 'Disconnected', simRole: 'Not used. Positions in the simulator are its own ground truth; the operator judges position by eye.' },
  { claimId: 'camera', group: 'unverified', tag: 'Not started', simRole: 'Absent: no experiment has a way to confirm a heat detection by eye.' },
  { claimId: 'leak', group: 'unverified', tag: 'Not in program', simRole: 'Not modelled: its motor cut-off is not in the current program.' },
  { claimId: 'sonar', group: 'unavailable', tag: 'NON-OPERATIONAL', simRole: 'No input in any experiment. Anything under the surface is invisible to the robot.' },
  { claimId: 'tilt', group: 'unavailable', tag: 'REMOVED', simRole: 'No roll or pitch input and no tip-over stop in any experiment. A safety limitation of every run.' },
  { claimId: 'water-test', group: 'untested', tag: 'None yet', simRole: 'Every result in this simulator is synthetic.' },
  { claimId: 'floats', group: 'untested', tag: 'Not in water', simRole: 'Assumed to float upright. Stability and roll are not modelled.' },
  { claimId: 'drives', group: 'untested', tag: 'Estimate only', simRole: 'Speed comes from the team’s 1.2 m/s hull-speed estimate, an editable assumption.' },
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

const byId = new Map(CLAIMS.map((c) => [c.id, c]))

export const HARDWARE_STATUS: HardwareStatus[] = HARDWARE.flatMap((h) => {
  const c = byId.get(h.claimId)
  if (!c) return []
  return [{ ...h, feature: t(c.feature), stampLabel: t(PROOF_STAMPS[c.stamp].label), stamp: c.stamp, date: c.date, evidence: t(c.evidence), tested: TESTED_STAMPS.has(c.stamp) }]
})

export function hardwareFor(ids: string[]): HardwareStatus[] {
  return ids.flatMap((id) => HARDWARE_STATUS.filter((h) => h.claimId === id))
}

/** limitations that apply to every run, worded from the status file */
export function commonLimitations(): string[] {
  const tilt = byId.get('tilt')
  const sonar = byId.get('sonar')
  const water = byId.get('water-test')
  return [
    `${INTEGRITY_LABEL}. ${water ? t(water.evidence) : 'No water test yet.'}`,
    `Safety: no tip-over protection. ${tilt ? t(tilt.evidence) : 'The tilt sensor was removed.'} Roll and pitch are neither measured nor modelled.`,
    `Sonar is not operational (${sonar ? t(sonar.evidence) : 'no working unit'}): nothing under the surface can be sensed.`,
    'The robot does not drive itself. The controller stands in for a person on the phone plus proposed safety behaviours (failsafe, return on low charge, obstacle avoidance), none of which are in the current program.',
    'No position sensor is in use (GPS disconnected). Positions and drift are the simulator’s own ground truth.',
    'Every model constant is an assumption; only the hull length and the 11.1 V, 3-cell pack are documented. See the assumption fingerprint.',
  ]
}
