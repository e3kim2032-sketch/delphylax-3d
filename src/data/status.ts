import { tx, type Text } from './text'

/**
 * THE STATUS FILE. Every stamp on the site comes from here, so changing a status is a
 * one-line edit: find the claim below and change its `stamp`, `date` or `evidence`.
 *
 * Facts: docs/site-v2/BRIEF.md section 8 (as of Nov 30, 2026) and DECISIONS.md.
 */

/* ------------------------------------------------------------------ */
/* The kinds of stamp                                                   */
/* ------------------------------------------------------------------ */

/**
 * Proof stamps: what we can honestly say about a claim.
 *
 * Since Dec 5, 2026 (Eddie) the site reads as a finished report reads: what works, its
 * limitations, and the improvements that come next. The words "Works on the bench",
 * "Planned", "Waiting" and "Removed" are gone; the facts are not. Each claim's evidence
 * line still says exactly what was seen and what was not.
 *
 *   WORKS   seen working (on the desk: nothing has been in water)
 *   LIMIT   something the robot cannot do today, or has not been shown to do
 *   NEXT    a part or a test that is not built, not switched on or not done yet
 *
 * `label` is the word on a stamp; `group` is the heading over the rows that carry it.
 */
export type ProofStamp = 'MEASURED' | 'WORKS' | 'SIMULATED' | 'LIMIT' | 'NEXT'
export const PROOF_STAMPS: Record<ProofStamp, { label: Text; group: Text; meaning: Text }> = {
  MEASURED: { label: tx('Measured'), group: tx('Measured'), meaning: tx('We have a number from a test.') },
  WORKS: { label: tx('Works'), group: tx('Works'), meaning: tx('Seen working, not in water.') },
  SIMULATED: { label: tx('Simulated'), group: tx('Simulated'), meaning: tx('Drawn or animated, not real.') },
  LIMIT: { label: tx('Limitation'), group: tx('Limitations'), meaning: tx('What the robot cannot do today, or has not been shown to do.') },
  NEXT: { label: tx('Future improvement'), group: tx('Future improvements'), meaning: tx('Not built, not switched on or not tested yet.') },
}
/** the order the legend shows them in */
export const PROOF_STAMP_ORDER: ProofStamp[] = ['MEASURED', 'WORKS', 'SIMULATED', 'LIMIT', 'NEXT']

/** Failure stamps: how a failure ended. */
export type FailureStamp = 'FIXED' | 'REPLACED' | 'DROPPED' | 'OPEN'
export const FAILURE_STAMPS: Record<FailureStamp, { label: Text; meaning: Text }> = {
  FIXED: { label: tx('Fixed'), meaning: tx('We made it work.') },
  REPLACED: { label: tx('Replaced'), meaning: tx('A different part or approach took its place.') },
  DROPPED: { label: tx('Dropped'), meaning: tx('We stopped trying. It is not on the robot.') },
  OPEN: { label: tx('Open'), meaning: tx('Not solved yet.') },
}

export const FAILURE_STAMP_ORDER: FailureStamp[] = ['FIXED', 'REPLACED', 'DROPPED', 'OPEN']

/** Cause tags for failures. */
export type Cause = 'wiring' | 'wrong-part' | 'fit' | 'software' | 'shipping' | 'idea'
export const CAUSES: Record<Cause, { label: Text }> = {
  wiring: { label: tx('Wiring') },
  'wrong-part': { label: tx('Wrong part') },
  fit: { label: tx('Fit') },
  software: { label: tx('Software') },
  shipping: { label: tx('Shipping') },
  idea: { label: tx('Idea') },
}

export const CAUSE_ORDER: Cause[] = ['wiring', 'wrong-part', 'fit', 'software', 'shipping', 'idea']

/** Where a bought part is now (Materials page). */
export type PartStatus = 'ON' | 'SPARE' | 'DEAD' | 'RETURNED' | 'CANCELLED' | 'WAITING'
export const PART_STATUSES: Record<PartStatus, { label: Text; meaning: Text }> = {
  ON: { label: tx('On the robot'), meaning: tx('Part of the current build. That does not mean it has been tested, and the electronics are not in the box yet.') },
  SPARE: { label: tx('Spare'), meaning: tx('We have it. It is not on the robot.') },
  DEAD: { label: tx('Dead'), meaning: tx('Broken.') },
  RETURNED: { label: tx('Returned'), meaning: tx('Sent back.') },
  CANCELLED: { label: tx('Cancelled'), meaning: tx('The order was cancelled.') },
  WAITING: { label: tx('Waiting'), meaning: tx('Not here yet, or here and not working yet.') },
}
export const PART_STATUS_ORDER: PartStatus[] = ['ON', 'SPARE', 'DEAD', 'RETURNED', 'CANCELLED', 'WAITING']
/** a receipt line whose place the build records do not give */
/* "Not confirmed yet" read as "not bought" (Eddie, Dec 4, 2026): the parts were bought; what is missing is where each one is now */
export const PART_STATUS_UNCONFIRMED = { label: tx('Place not recorded'), meaning: tx('The build records do not say where this part is now.') }

/** Our own prices are one of these two, and nothing else. */
export type PriceKind = 'estimate' | 'receipt'
export const PRICE_KIND_ORDER: PriceKind[] = ['estimate', 'receipt']
export const PRICE_KINDS: Record<PriceKind, { label: Text; short: Text; meaning: Text }> = {
  estimate: { label: tx('Estimate'), short: tx('est.'), meaning: tx('Our own planning number, not a price we paid.') },
  /* shown as "Paid", not "Receipt": the amounts are Eddie's word (Dec 5, 2026), and no shop receipt is on file */
  receipt: { label: tx('Paid'), short: tx('paid'), meaning: tx('What we paid.') },
}

/* ------------------------------------------------------------------ */
/* The claims                                                           */
/* ------------------------------------------------------------------ */

export interface Claim {
  id: string
  /** short name of the feature or claim */
  feature: Text
  stamp: ProofStamp
  /** ISO date the stamp was last true (printed under the stamp) */
  date: string
  /** one line of evidence */
  evidence: Text
  /** ids in failures.ts: the failure stories behind this claim, oldest first */
  failureIds: string[]
}

/**
 * Every stamped claim on the site. The first fourteen are the proof board rows, in
 * board order; the rest are claims made elsewhere on the pages.
 */
export const CLAIMS: Claim[] = [
  // ---- proof board (Robot page) ----
  { id: 'floats', feature: tx('Floats'), stamp: 'LIMIT', date: '2026-11-30', evidence: tx('The hulls and deck are built. It has not been in water.'), failureIds: [] },
  {
    id: 'drives',
    feature: tx('Drives'),
    stamp: 'LIMIT',
    date: '2026-11-30',
    evidence: tx(
      'No water test yet. About 1.2 m/s at most is an estimate from the hull length, not a measurement. It is built for slow street floods and cannot work against a fast river current. The current it can hold against is untested.',
    ),
    failureIds: [],
  },
  {
    id: 'thrusters',
    feature: tx('Thrusters'),
    stamp: 'WORKS',
    date: '2026-11-30',
    evidence: tx('Both spin, run from a phone page over WiFi.'),
    failureIds: ['serial-newline', 'lock-nuts', 'thruster-clamp'],
  },
  { id: 'heat-camera', feature: tx('Heat camera'), stamp: 'WORKS', date: '2026-11-30', evidence: tx('It shows a live picture on the phone.'), failureIds: ['esp32-1', 'heat-camera'] },
  { id: 'camera', feature: tx('Normal camera'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('Not started.'), failureIds: [] },
  { id: 'lidar', feature: tx('LiDAR'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('It has arrived. It has not been tested.'), failureIds: [] },
  { id: 'sonar', feature: tx('Sonar'), stamp: 'WORKS', date: '2026-12-01', evidence: tx('Two DFRobot SEN0599s are on the robot: one points forward, one points down for depth. Their readings show on the phone page.'), failureIds: ['sonar-1', 'sonar-2', 'sonar-3'] },
  { id: 'gps', feature: tx('GPS'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('It worked on the bench on Nov 21–22. It is disconnected now.'), failureIds: [] },
  {
    id: 'leak',
    feature: tx('Leak sensor'),
    stamp: 'NEXT',
    date: '2026-11-30',
    evidence: tx('It is wired. Its motor cut-off worked on an earlier program on Nov 21 and is not in the current program.'),
    failureIds: [],
  },
  {
    id: 'tilt',
    feature: tx('Tilt cut-off'),
    stamp: 'LIMIT',
    date: '2026-11-28',
    evidence: tx('The wiring mistake that damaged ESP32 number 2 killed the tilt sensor. It was removed for good on Nov 28. There is no tip-over safety stop.'),
    failureIds: ['esp32-2', 'tilt-sensor'],
  },
  { id: 'pod-drop', feature: tx('Pod drop'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('The Pod is glued and sealed. Its release servo is not built.'), failureIds: [] },
  { id: 'lights', feature: tx('Lights'), stamp: 'WORKS', date: '2026-11-30', evidence: tx('Both kinds light up on the bench.'), failureIds: [] },
  {
    id: 'phone',
    feature: tx('Phone control'),
    stamp: 'WORKS',
    date: '2026-11-30',
    evidence: tx('A phone web page over WiFi runs the thrusters, and code updates go over WiFi too. It does not drive itself. That is planned.'),
    failureIds: [],
  },
  { id: 'water-test', feature: tx('Water test'), stamp: 'LIMIT', date: '2026-11-30', evidence: tx('None yet. Nothing is measured in water.'), failureIds: [] },

  // ---- claims made elsewhere ----
  { id: 'box', feature: tx('Electronics in the box'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('The box and its cable glands are done. The electronics are not inside it yet.'), failureIds: ['gland-holes', 'glands-shell'] },
  { id: 'battery', feature: tx('Battery run time'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('Run time has not been measured.'), failureIds: [] },
  { id: 'pod-glow', feature: tx('Pod glow'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('Not seen working yet.'), failureIds: [] },
  { id: 'pod-animation', feature: tx('Pod drop animation'), stamp: 'SIMULATED', date: '2026-11-30', evidence: tx('An animation of the real Pod model. Not a real drop.'), failureIds: [] },
  { id: 'fvi', feature: tx('Flood Vulnerability Index program'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('In development.'), failureIds: [] },
  { id: 'pilot', feature: tx('Fire station pilot'), stamp: 'NEXT', date: '2026-11-30', evidence: tx('This is a proposal. No station has run it yet.'), failureIds: [] },
  /* Eddie, Dec 5, 2026: a design decision. Asked whether the program is written, he answered "It's the plan". */
  { id: 'two-sensors', feature: tx('Sonar and heat read together'), stamp: 'NEXT', date: '2026-12-05', evidence: tx('A plan. No program is written.'), failureIds: [] },
]

/** The proof board rows, in order. Fourteen features, as listed in the brief. */
export const PROOF_BOARD: string[] = ['floats', 'drives', 'thrusters', 'heat-camera', 'camera', 'lidar', 'sonar', 'gps', 'leak', 'tilt', 'pod-drop', 'lights', 'phone', 'water-test']
