/**
 * Shared types for the Delphylax engineering test simulator.
 *
 * The engine (src/sim) is plain TypeScript with no React and no DOM, so the same code runs
 * in the page and in the check script (tools/check/sim.mjs). Every run is a pure function
 * of (experiment, assumptions, seed): the same three inputs always give the same trace.
 *
 * Units: metres, seconds, radians inside the engine (degrees only at the edges), volts,
 * percent for charge and commands where noted.
 */

export type ResultClass = 'PASS' | 'WARNING' | 'FAIL'

export interface Vec {
  x: number
  y: number
}

/* ------------------------------------------------------------------ */
/* World                                                                */
/* ------------------------------------------------------------------ */

export type Shape = { type: 'circle'; x: number; y: number; r: number } | { type: 'rect'; x: number; y: number; w: number; h: number }

export interface Obstacle {
  id: string
  label: string
  kind: 'debris' | 'vehicle' | 'building' | 'barrier'
  shape: Shape
  /** carried by the current (floating debris) */
  drifts: boolean
}

/** Something under the surface: LiDAR cannot see it; the forward sonar can. */
export interface SubmergedHazard {
  id: string
  label: string
  x: number
  y: number
  r: number
}

export interface HeatSource {
  id: string
  label: string
  /** ground truth: is this a simulated person or a warm object */
  kind: 'human' | 'warm-object'
  x: number
  y: number
  /** apparent temperature above the water background, °C */
  dT: number
  /** size above the water, m */
  width: number
  height: number
  /** fraction of the heat signature not hidden by debris, 0..1 */
  visible: number
  drifts: boolean
}

export interface WorldSpec {
  width: number
  height: number
  launch: Vec
  /** where the phone / WiFi access point stands */
  operator: Vec
  searchArea: { x: number; y: number; w: number; h: number } | null
  obstacles: Obstacle[]
  heat: HeatSource[]
  submerged: SubmergedHazard[]
}

/* ------------------------------------------------------------------ */
/* Experiment                                                           */
/* ------------------------------------------------------------------ */

export interface EnvironmentSpec {
  /** surface current speed, m/s */
  currentSpeed: number
  /** direction the water flows toward, degrees (0 = east / right, 90 = north / up) */
  currentDirDeg: number
  /** scenario water depth, m (the down sonar reads it, with noise) */
  depth: number
  ambient: 'day' | 'night'
  /** WiFi signal at the reference distance from the phone, dBm */
  rssiNominal: number
  /** scheduled complete WiFi interruptions */
  dropouts: { start: number; duration: number }[]
  /** long-run fraction of LiDAR readings that come back valid, 0..1 */
  lidarAvailability: number
  /** mean length of a burst of missing LiDAR readings, s */
  lidarBurst: number
}

export interface InitialConditions {
  /** true state of charge at t = 0, % */
  soc: number
  x: number
  y: number
  headingDeg: number
  /** speed through the water at t = 0, m/s */
  speed: number
  lightsOn: boolean
}

export interface MissionSpec {
  kind: 'search' | 'transit' | 'open-loop' | 'pod-release'
  /** planned path, in order */
  waypoints: Vec[]
  /** target speed over ground, m/s */
  speed: number
  /** open-loop phase (thruster imbalance) */
  openLoop?: { cmdL: number; cmdR: number; duration: number; channelGainR: number }
  /** pod release: where to hold station and which heat source is the person */
  pod?: { holdPoint: Vec; targetId: string }
}

/** One acceptance criterion. Thresholds are proposed by the team and editable in code. */
export interface Criterion {
  id: string
  label: string
  /** the threshold in words, printed in reports */
  threshold: string
  /** reads the value from the metrics; null means "could not be measured in this run" */
  measure: (m: Metrics) => number | boolean | null
  format: (v: number | boolean | null) => string
  judge: (v: number | boolean | null) => ResultClass
}

export interface ExperimentDef {
  id: string
  n: number
  slug: string
  name: string
  purpose: string
  initial: InitialConditions
  env: EnvironmentSpec
  world: WorldSpec
  mission: MissionSpec
  /** longest the run may take, s */
  duration: number
  /** claim ids in src/data/status.ts this experiment leans on */
  dependsOn: string[]
  expected: string[]
  criteria: Criterion[]
  limitations: string[]
  recommendations: string[]
  /** a result that can be no better than WARNING, and why (e.g. hardware not built) */
  capAtWarning?: string
  observe: (m: Metrics) => string[]
  conclude: (m: Metrics, result: ResultClass) => string
}

/** Scenario values a student may change for one run. A changed run is marked "modified". */
export interface Overrides {
  currentSpeed?: number
  currentDirDeg?: number
  rssiNominal?: number
  soc?: number
  lidarAvailability?: number
  ambient?: 'day' | 'night'
}

/* ------------------------------------------------------------------ */
/* Trace                                                                */
/* ------------------------------------------------------------------ */

export type LidarStatus = 'echo' | 'no-echo' | 'unavailable'

export interface LidarReading {
  /** beam angle relative to the bow, rad */
  angle: number
  status: LidarStatus
  /** metres; only for 'echo' */
  range: number | null
  /** ground truth for evaluation only: what the beam really hit */
  hitId: string | null
}

/**
 * One ping of the forward sonar. Like a LiDAR beam it is an echo, no echo within range, or
 * no reading at all; a ping with no reading is never clear water. It gives a distance, not
 * a direction.
 */
export interface SonarReading {
  status: LidarStatus
  /** metres; only for 'echo' */
  range: number | null
  /** ground truth for evaluation only: what the ping really hit */
  hitId: string | null
}

export type HeatState = 'none' | 'candidate' | 'confirmed' | 'rejected'

export type Mode = 'idle' | 'follow' | 'open-loop' | 'hold' | 'withdraw' | 'return' | 'complete' | 'cutoff' | 'aborted'

export type LinkState = 'ok' | 'degraded' | 'lost'

/** One telemetry sample (recorded at 4 Hz). */
export interface Sample {
  t: number
  x: number
  y: number
  /** heading, rad (0 = east) */
  psi: number
  /** speed through water, m/s */
  u: number
  /** speed over ground, m/s */
  sog: number
  /** yaw rate, rad/s */
  r: number
  /** commands sent by the operator station, % (-100..100) */
  opL: number
  opR: number
  /** commands reaching the thrusters after link, failsafe and onboard guards, % */
  cmdL: number
  cmdR: number
  /** model state of charge (what the simulator knows), % */
  soc: number
  /** charge estimated from loaded pack voltage (what the robot could know), % */
  socEst: number
  vPack: number
  rssi: number
  /** packet loss over the last 2 s, % */
  loss: number
  /** mean latency of commands delivered in the last 2 s, ms; null if none delivered */
  latency: number | null
  link: LinkState
  failsafe: boolean
  /** highest heat-detection confidence in view, 0..1 */
  heatConf: number
  heatLabel: string
  /** per heat source (same order as world.heat) */
  heatStates: HeatState[]
  heatConfs: number[]
  /** positions of heat sources (they may drift), flat [x0, y0, x1, y1, ...] */
  heatPos: number[]
  /** fraction of LiDAR beams valid in this scan, 0..1 */
  lidarAvail: number
  /** nearest valid echo, m; null if no valid echo */
  lidarMin: number | null
  beams: LidarReading[]
  /** newest forward sonar ping (status and range, m) */
  sonar: { status: LidarStatus; range: number | null }
  /** newest down sonar reading: water depth under the hull, m; null when the ping gave no reading */
  depthRead: number | null
  /** positions of drifting obstacles, flat [x, y, ...] in world.obstacles order (static ones repeat) */
  obsPos: number[]
  currentSpeed: number
  /** displacement caused by the current alone since t = 0, m */
  drift: number
  /** straight-line distance from the start point, m */
  disp: number
  /** distance from the planned path, m (null when not following a path) */
  xte: number | null
  mode: Mode
  /** steering away from the path because of a LiDAR echo */
  avoiding: boolean
  /** the controller's speed limit from LiDAR (1 = none) */
  speedLimit: number
  pod: { x: number; y: number } | null
  lightsOn: boolean
}

export type Severity = 'info' | 'warn' | 'critical'

export interface SimEvent {
  t: number
  severity: Severity
  kind: string
  message: string
}

/* ------------------------------------------------------------------ */
/* Metrics                                                              */
/* ------------------------------------------------------------------ */

export interface HeatOutcome {
  id: string
  label: string
  kind: 'human' | 'warm-object'
  dT: number
  visible: number
  finalState: HeatState
  firstCandidateT: number | null
  firstCandidateRange: number | null
  confirmT: number | null
  confirmRange: number | null
  rejectT: number | null
  maxConf: number
  /** time spent flagged as a candidate, s */
  candidateTime: number
}

export interface Metrics {
  duration: number
  distance: number
  meanSog: number
  socStart: number
  socEnd: number
  socEstEnd: number
  energyUsed: number
  minVoltage: number
  /** thrust available at full command at the lowest voltage, relative to a full pack, % */
  minThrustAvailable: number
  meanLatency: number | null
  p95Latency: number | null
  meanLoss: number
  maxLoss: number
  minRssi: number
  packetsSent: number
  packetsLost: number
  /** longest stretch without a delivered command, s */
  maxCommandGap: number
  failsafeCount: number
  failsafeTime: number
  /** time from the first scheduled dropout to the failsafe stopping the thrusters, s */
  failsafeDelay: number | null
  /** time from the end of the first dropout to the first command reaching the thrusters, s */
  recoveryTime: number | null
  /** distance the boat moved while the link was down (first dropout), m */
  outageTravel: number | null
  lidarAvailability: number
  lidarUnavailable: number
  lidarReadings: number
  /** unavailable readings the controller used as if they were measurements (must stay 0) */
  lidarMisused: number
  /** time the controller slowed down because LiDAR data was missing, s */
  unknownSlowTime: number
  /** first LiDAR echo from each obstacle, by id */
  firstEchoT: Record<string, number>
  maxXte: number | null
  p95Xte: number | null
  rmsXte: number | null
  driftTotal: number
  finalDisp: number
  contacts: number
  contactIds: string[]
  minClearance: Record<string, number>
  coverage: number
  missionComplete: boolean
  returnTriggered: boolean
  returnT: number | null
  returnedHome: boolean
  cutoff: boolean
  heat: HeatOutcome[]
  humansTotal: number
  humansConfirmed: number
  falsePositives: number
  correctRejections: number
  maxThrottle: number
  /** mean of the two thruster commands' sizes while following a path, % */
  meanThrottle: number
  /** share of time with a thruster command at or above 95 %, % */
  saturatedShare: number
  lightsEnergyShare: number
  submergedPasses: string[]
  /** first forward sonar echo from each thing it hit, s (ground truth for evaluation) */
  sonarEchoT: Record<string, number>
  /** closest pass to each submerged hazard, m from the hull's edge (negative: passed over it) */
  submergedMinClear: Record<string, number>
  /** share of forward sonar pings that returned a reading, % */
  sonarAvail: number
  openLoop: { yawRateDegS: number; turnRadius: number | null; headingChange10s: number; lateral10s: number } | null
  /** mean steering trim the operator needed while correcting an imbalance, % */
  trim: number | null
  closedLoopP95Xte: number | null
  pod: {
    requested: boolean
    requestT: number | null
    confirmedBefore: boolean
    released: boolean
    minDist: number | null
    finalDist: number | null
    withdrawDist: number | null
  } | null
  nominalTransitTime: number
  transitTime: number | null
  operatorNoise: number
}

/* ------------------------------------------------------------------ */
/* Run                                                                  */
/* ------------------------------------------------------------------ */

export interface CriterionResult {
  id: string
  label: string
  threshold: string
  value: string
  result: ResultClass
}

export interface Evaluation {
  result: ResultClass
  criteria: CriterionResult[]
  observations: string[]
  conclusion: string
  capReason: string | null
}

export interface RunResult {
  runId: string
  experimentId: string
  seed: number
  /** fingerprint of the assumption values, so two reports can be compared */
  assumptionsHash: string
  modified: boolean
  overrides: Overrides
  samples: Sample[]
  events: SimEvent[]
  metrics: Metrics
  evaluation: Evaluation
  /** the effective world (after overrides) */
  world: WorldSpec
  env: EnvironmentSpec
  initial: InitialConditions
  mission: MissionSpec
}
