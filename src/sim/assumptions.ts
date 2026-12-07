/**
 * Every number the simulator needs that nobody has measured on the real robot.
 *
 * Nothing here is a specification of Delphylax. Each value carries its basis:
 *   documented     a fact from the build records (src/data, delphylax-overview.md)
 *   team-estimate  the team's own planning estimate, written down before this simulator
 *   model          a modelling choice made for the simulator, with no Delphylax data behind it
 * Only "documented" values describe the real robot, and even those are not performance
 * measurements. All values can be changed on the Assumptions tab, and every report prints
 * the fingerprint of the set it was run with.
 */

export type AssumptionBasis = 'documented' | 'team-estimate' | 'model'

export type AssumptionGroup = 'Hull and propulsion' | 'Battery and power' | 'WiFi link' | 'Heat camera and detection' | 'LiDAR' | 'Sonar' | 'Controller and safety responses'

export const ASSUMPTION_GROUPS: AssumptionGroup[] = [
  'Hull and propulsion',
  'Battery and power',
  'WiFi link',
  'Heat camera and detection',
  'LiDAR',
  'Sonar',
  'Controller and safety responses',
]

export interface AssumptionDef {
  key: string
  group: AssumptionGroup
  label: string
  unit: string
  default: number
  min: number
  max: number
  step: number
  basis: AssumptionBasis
  source: string
  /** a value that picks between named behaviours */
  options?: { value: number; label: string }[]
}

const A = (d: AssumptionDef): AssumptionDef => d

export const ASSUMPTIONS = [
  // ---- hull and propulsion ----
  A({ key: 'hullLength', group: 'Hull and propulsion', label: 'Hull length, nose to tail', unit: 'm', default: 0.94, min: 0.8, max: 1.1, step: 0.01, basis: 'documented', source: 'Build record: two 76 cm PVC pipes with printed cones, 94 cm nose to tail (src/data/robot.ts).' }),
  A({ key: 'beam', group: 'Hull and propulsion', label: 'Outer width, hull to hull', unit: 'm', default: 0.45, min: 0.3, max: 0.8, step: 0.01, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'vmax', group: 'Hull and propulsion', label: 'Speed through water at 100 % on both thrusters', unit: 'm/s', default: 1.2, min: 0.3, max: 2, step: 0.05, basis: 'team-estimate', source: 'Team estimate: hull-speed limit for a 0.9 m hull (status.ts "drives").' }),
  A({ key: 'tauU', group: 'Hull and propulsion', label: 'Speed response time constant', unit: 's', default: 1.5, min: 0.3, max: 6, step: 0.1, basis: 'model', source: 'Modelling choice. Time to reach 63 % of a new speed.' }),
  A({ key: 'yawFull', group: 'Hull and propulsion', label: 'Turn rate, one thruster full and one off', unit: '°/s', default: 30, min: 5, max: 90, step: 1, basis: 'model', source: 'Modelling choice. Turn rate grows with the square root of the thrust difference.' }),
  A({ key: 'tauR', group: 'Hull and propulsion', label: 'Turn response time constant', unit: 's', default: 0.6, min: 0.1, max: 3, step: 0.05, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'reverseEff', group: 'Hull and propulsion', label: 'Reverse thrust relative to forward', unit: '×', default: 0.7, min: 0.2, max: 1, step: 0.05, basis: 'model', source: 'Modelling choice. The ESCs run forward and reverse (materials.ts).' }),
  A({ key: 'rightStrength', group: 'Hull and propulsion', label: 'Right thruster pull relative to left', unit: '×', default: 1, min: 0.5, max: 1.5, step: 0.01, basis: 'model', source: 'Modelling choice: identical thrusters.' }),

  // ---- battery and power ----
  A({ key: 'enduranceFull', group: 'Battery and power', label: 'Run time with both thrusters at 100 %', unit: 'min', default: 15, min: 3, max: 90, step: 1, basis: 'model', source: 'Modelling choice (status.ts "battery"). This sets how fast the charge falls.' }),
  A({ key: 'electronicsShare', group: 'Battery and power', label: 'Controller and sensors draw, share of full-throttle power', unit: '%', default: 3, min: 0, max: 20, step: 0.5, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'lightsShare', group: 'Battery and power', label: 'Searchlights and light strips draw, share of full-throttle power', unit: '%', default: 4, min: 0, max: 20, step: 0.5, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'sagFull', group: 'Battery and power', label: 'Pack voltage sag at full throttle', unit: 'V', default: 0.8, min: 0, max: 2.5, step: 0.05, basis: 'model', source: 'Modelling choice. The pack is a 3-cell lithium battery, 11.1 V nominal (documented).' }),
  A({ key: 'sagComp', group: 'Battery and power', label: 'Share of the voltage sag the charge estimate corrects for', unit: '×', default: 0.75, min: 0, max: 1, step: 0.05, basis: 'model', source: 'Proposed design: the program would correct its voltage-based charge estimate for the load. 0 reads charge straight from the loaded voltage.' }),
  A({ key: 'lvcCell', group: 'Battery and power', label: 'Low-voltage cutoff, per cell', unit: 'V', default: 3.4, min: 3, max: 3.7, step: 0.05, basis: 'model', source: 'Modelling choice.' }),

  // ---- WiFi ----
  A({ key: 'rssiRefDist', group: 'WiFi link', label: 'Distance at which the nominal signal applies', unit: 'm', default: 15, min: 2, max: 60, step: 1, basis: 'model', source: 'Modelling choice: an experiment’s dBm value is the signal at this distance from the phone.' }),
  A({ key: 'pathLossExp', group: 'WiFi link', label: 'Path-loss exponent', unit: '', default: 2, min: 0, max: 4, step: 0.1, basis: 'model', source: 'Modelling choice. 2 is free space; 0 turns distance off.' }),
  A({ key: 'per50', group: 'WiFi link', label: 'Signal at which half the command packets are lost', unit: 'dBm', default: -82, min: -95, max: -65, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'perSlope', group: 'WiFi link', label: 'Packet-loss curve width', unit: 'dB', default: 3, min: 0.5, max: 8, step: 0.5, basis: 'model', source: 'Modelling choice (logistic curve).' }),
  A({ key: 'latBase', group: 'WiFi link', label: 'Command latency on a strong signal', unit: 'ms', default: 30, min: 5, max: 200, step: 5, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'latSpan', group: 'WiFi link', label: 'Extra latency on a very weak signal', unit: 'ms', default: 400, min: 0, max: 2000, step: 10, basis: 'model', source: 'Modelling choice: retries and slower data rates.' }),
  A({ key: 'lat50', group: 'WiFi link', label: 'Signal at which half the extra latency applies', unit: 'dBm', default: -80, min: -95, max: -60, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'cmdRate', group: 'WiFi link', label: 'Command packets per second from the phone', unit: 'Hz', default: 10, min: 2, max: 50, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'linkTimeout', group: 'WiFi link', label: 'Link-loss timeout before the failsafe acts', unit: 's', default: 1, min: 0.2, max: 5, step: 0.1, basis: 'model', source: 'Proposed design.' }),
  A({
    key: 'failsafePolicy',
    group: 'WiFi link',
    label: 'Failsafe response on link loss',
    unit: '',
    default: 0,
    min: 0,
    max: 1,
    step: 1,
    basis: 'model',
    source: 'Proposed design, not in the current program.',
    options: [
      { value: 0, label: 'Stop both thrusters' },
      { value: 1, label: 'Hold the last command' },
    ],
  }),

  // ---- heat camera ----
  A({ key: 'fovDeg', group: 'Heat camera and detection', label: 'Heat camera horizontal field of view', unit: '°', default: 55, min: 20, max: 120, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'resX', group: 'Heat camera and detection', label: 'Heat camera horizontal pixels', unit: 'px', default: 32, min: 8, max: 160, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'thermalFps', group: 'Heat camera and detection', label: 'Frames analysed per second', unit: 'Hz', default: 4, min: 1, max: 16, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'netd', group: 'Heat camera and detection', label: 'Sensor noise (NETD)', unit: '°C', default: 0.15, min: 0.02, max: 1, step: 0.01, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'clutterDay', group: 'Heat camera and detection', label: 'Water-surface clutter, day (sun glint, ripples)', unit: '°C', default: 0.6, min: 0, max: 2, step: 0.05, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'clutterNight', group: 'Heat camera and detection', label: 'Water-surface clutter, night', unit: '°C', default: 0.35, min: 0, max: 2, step: 0.05, basis: 'model', source: 'Modelling choice: no sun glint at night.' }),
  A({ key: 'snr50', group: 'Heat camera and detection', label: 'Contrast-to-noise ratio for 50 % confidence', unit: '', default: 3, min: 1, max: 8, step: 0.1, basis: 'model', source: 'Modelling choice for the person detector.' }),
  A({ key: 'confirmConf', group: 'Heat camera and detection', label: 'Confidence needed to confirm a person', unit: '', default: 0.8, min: 0.5, max: 0.99, step: 0.01, basis: 'model', source: 'Proposed acceptance rule.' }),
  A({ key: 'confirmHold', group: 'Heat camera and detection', label: 'Time the confidence must stay above it', unit: 's', default: 1, min: 0, max: 5, step: 0.25, basis: 'model', source: 'Proposed acceptance rule.' }),
  A({ key: 'humanWidth', group: 'Heat camera and detection', label: 'Reference width of a person above water', unit: 'm', default: 0.4, min: 0.2, max: 0.8, step: 0.05, basis: 'model', source: 'Modelling choice: head and shoulders.' }),
  A({ key: 'humanAspect', group: 'Heat camera and detection', label: 'Reference height-to-width ratio of a person', unit: '', default: 0.9, min: 0.3, max: 2, step: 0.05, basis: 'model', source: 'Modelling choice.' }),

  // ---- LiDAR ----
  A({ key: 'lidarBeams', group: 'LiDAR', label: 'Beams across the forward sector', unit: '', default: 9, min: 1, max: 31, step: 2, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'lidarSpanDeg', group: 'LiDAR', label: 'Forward sector width', unit: '°', default: 80, min: 0, max: 180, step: 5, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'lidarRange', group: 'LiDAR', label: 'Maximum range', unit: 'm', default: 8, min: 1, max: 40, step: 0.5, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'lidarRate', group: 'LiDAR', label: 'Scans per second', unit: 'Hz', default: 10, min: 1, max: 30, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'lidarNoise', group: 'LiDAR', label: 'Range noise', unit: 'm', default: 0.02, min: 0, max: 0.3, step: 0.01, basis: 'model', source: 'Modelling choice.' }),

  // ---- sonar: two SEN0599s, one forward and one down (status.ts "sonar") ----
  A({ key: 'sonarRange', group: 'Sonar', label: 'Forward sonar maximum range', unit: 'm', default: 3, min: 0.5, max: 10, step: 0.1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'sonarBeamDeg', group: 'Sonar', label: 'Forward sonar beam width', unit: '°', default: 20, min: 4, max: 60, step: 1, basis: 'model', source: 'Modelling choice. The beam is level, so the bottom is not an echo.' }),
  A({ key: 'sonarRate', group: 'Sonar', label: 'Pings per second, each sonar', unit: 'Hz', default: 5, min: 1, max: 20, step: 1, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'sonarNoise', group: 'Sonar', label: 'Range noise, each sonar', unit: 'm', default: 0.03, min: 0, max: 0.3, step: 0.01, basis: 'model', source: 'Modelling choice.' }),
  A({ key: 'sonarValid', group: 'Sonar', label: 'Share of pings that return a reading', unit: '', default: 0.9, min: 0.2, max: 1, step: 0.01, basis: 'model', source: 'Modelling choice: muddy water, bubbles and waves cost some pings.' }),

  // ---- controller ----
  A({ key: 'avoidDist', group: 'Controller and safety responses', label: 'Distance at which obstacle avoidance starts', unit: 'm', default: 3, min: 1, max: 8, step: 0.1, basis: 'model', source: 'Proposed design.' }),
  A({ key: 'clearanceMargin', group: 'Controller and safety responses', label: 'Clearance the avoidance keeps beyond half the boat\u2019s width', unit: 'm', default: 0.3, min: 0, max: 1.5, step: 0.05, basis: 'model', source: 'Proposed design.' }),
  A({ key: 'stopDist', group: 'Controller and safety responses', label: 'Distance at which the onboard guard stops forward thrust', unit: 'm', default: 0.9, min: 0.2, max: 3, step: 0.1, basis: 'model', source: 'Proposed design.' }),
  A({ key: 'unknownThreshold', group: 'Controller and safety responses', label: 'Valid LiDAR share below which the path ahead counts as unknown', unit: '', default: 0.5, min: 0, max: 1, step: 0.05, basis: 'model', source: 'Proposed design: missing data is unknown, never clear.' }),
  A({ key: 'unknownCrawl', group: 'Controller and safety responses', label: 'Speed limit while the path ahead is unknown', unit: '×', default: 0.35, min: 0.05, max: 1, step: 0.05, basis: 'model', source: 'Proposed design.' }),
  A({ key: 'reserveSoc', group: 'Controller and safety responses', label: 'Estimated charge that triggers return to launch', unit: '%', default: 15, min: 0, max: 60, step: 1, basis: 'model', source: 'Proposed design, not in the current program.' }),
  A({ key: 'podDelay', group: 'Controller and safety responses', label: 'Pod release actuation time (simulated)', unit: 's', default: 1.5, min: 0.2, max: 10, step: 0.1, basis: 'model', source: 'The Pod’s release servo is not built (status.ts "pod-drop").' }),
  A({ key: 'operatorNoiseDay', group: 'Controller and safety responses', label: 'Operator position judgement error, day', unit: 'm', default: 0.15, min: 0, max: 2, step: 0.05, basis: 'model', source: 'Modelling choice. The robot is steered by a person on a phone; it has no position sensor in use (GPS disconnected).' }),
  A({ key: 'operatorNoiseNight', group: 'Controller and safety responses', label: 'Operator position judgement error, night', unit: 'm', default: 0.45, min: 0, max: 3, step: 0.05, basis: 'model', source: 'Modelling choice: the boat is seen only by its own lights.' }),
  A({ key: 'operatorHeadingNoise', group: 'Controller and safety responses', label: 'Operator heading judgement error', unit: '°', default: 4, min: 0, max: 30, step: 0.5, basis: 'model', source: 'Modelling choice.' }),
] as const satisfies readonly AssumptionDef[]

export type AssumptionKey = (typeof ASSUMPTIONS)[number]['key']
export type Assumptions = Record<AssumptionKey, number>

export const DEFAULT_ASSUMPTIONS: Assumptions = Object.fromEntries(ASSUMPTIONS.map((a) => [a.key, a.default])) as Assumptions

export const ASSUMPTION_BY_KEY: Record<AssumptionKey, AssumptionDef> = Object.fromEntries(ASSUMPTIONS.map((a) => [a.key, a])) as Record<AssumptionKey, AssumptionDef>

/** clamp every value into its allowed range and fill anything missing with its default */
export function sanitizeAssumptions(input: Partial<Record<string, unknown>> | null | undefined): Assumptions {
  const out = { ...DEFAULT_ASSUMPTIONS }
  if (!input) return out
  for (const a of ASSUMPTIONS) {
    const v = input[a.key]
    if (typeof v === 'number' && Number.isFinite(v)) out[a.key] = Math.min(a.max, Math.max(a.min, v))
  }
  return out
}

/** short stable fingerprint of an assumption set */
export function assumptionsHash(a: Assumptions): string {
  let h = 2166136261
  const s = ASSUMPTIONS.map((d) => `${d.key}=${a[d.key]}`).join(';')
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0).toString(16).padStart(8, '0')
}

/** the assumptions that differ from their defaults */
export function changedAssumptions(a: Assumptions): AssumptionDef[] {
  return ASSUMPTIONS.filter((d) => a[d.key] !== d.default)
}
