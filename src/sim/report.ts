import { ASSUMPTIONS, changedAssumptions, type Assumptions } from './assumptions'
import { EXPERIMENT_BY_ID } from './experiments'
import { INTEGRITY_LABEL, commonLimitations, hardwareFor } from './hardware'
import type { CriterionResult, ResultClass, RunResult, SimEvent } from './types'

/**
 * The report generated after every run. It is plain data (no functions), so it can be
 * saved, compared and exported as JSON or CSV without loss.
 */

export interface SensorInput {
  sensor: string
  state: 'modelled' | 'not modelled' | 'absent' | 'not used'
  input: string
}

export interface Report {
  integrityLabel: string
  generatedAt: string
  generator: string
  run: { runId: string; seed: number; assumptionsHash: string; modifiedFromSpec: boolean; overrides: Record<string, unknown> }
  experiment: { id: string; name: string; purpose: string }
  configuration: {
    initialConditions: Record<string, string | number | boolean>
    environment: Record<string, string | number | boolean>
    mission: Record<string, string | number>
    world: { obstacles: string[]; heatSources: string[]; submergedHazards: string[] }
    sensorInputs: SensorInput[]
    changedAssumptions: { key: string; label: string; value: number; default: number; unit: string }[]
  }
  telemetrySummary: { label: string; value: string }[]
  expected: string[]
  observed: string[]
  criteria: CriterionResult[]
  result: ResultClass
  resultNote: string | null
  conclusion: string
  limitations: string[]
  recommendations: string[]
  /** the real parts this experiment leans on, from the site's status file; `tested`: seen working or measured on the real robot (not in water) */
  hardware: { claimId: string; feature: string; status: string; stampLabel: string; tested: boolean; date: string; evidence: string; inThisSimulator: string }[]
  keyEvents: SimEvent[]
}

/** what each sensor feeds into a run; needs only the run's environment, so it also works before a run */
export function sensorInputs(run: Pick<RunResult, 'env'>, a: Assumptions): SensorInput[] {
  const clutter = run.env.ambient === 'night' ? a.clutterNight : a.clutterDay
  return [
    { sensor: 'Heat camera', state: 'modelled', input: `Modelled picture and detector. FOV ${a.fovDeg}°, ${a.resX} px wide, noise ${a.netd} °C, water clutter ${clutter} °C.` },
    { sensor: 'LiDAR', state: 'modelled', input: `Modelled. ${a.lidarBeams} beams over ${a.lidarSpanDeg}°, ${a.lidarRange} m range, ${Math.round(run.env.lidarAvailability * 100)} % of readings valid on average.` },
    { sensor: 'Sonar, forward (SEN0599)', state: 'modelled', input: `Modelled. A level beam ahead under the water, ${a.sonarBeamDeg}° wide, ${a.sonarRange} m range, ${a.sonarRate} pings/s, ${Math.round(a.sonarValid * 100)} % of pings return a reading.` },
    { sensor: 'Sonar, down (SEN0599)', state: 'modelled', input: `Modelled. Water depth under the hull, ${a.sonarRate} pings/s, noise ${a.sonarNoise} m, ${Math.round(a.sonarValid * 100)} % of pings return a reading.` },
    { sensor: 'Fish finder', state: 'not used', input: 'Depth on its own screen only. Not an input.' },
    { sensor: 'Tilt sensor', state: 'absent', input: 'ABSENT (removed Nov 28, 2026). No input; no tip-over stop.' },
    { sensor: 'GPS', state: 'not used', input: 'Disconnected. Not used.' },
    { sensor: 'Normal camera', state: 'absent', input: 'No input.' },
    { sensor: 'Leak sensor', state: 'not used', input: 'Not modelled.' },
    { sensor: 'Battery voltage', state: 'modelled', input: 'Modelled with a generic 3-cell lithium-polymer curve and voltage sag under load.' },
    { sensor: 'WiFi signal', state: 'modelled', input: `Modelled: ${run.env.rssiNominal} dBm at ${a.rssiRefDist} m from the phone, path-loss exponent ${a.pathLossExp}${run.env.dropouts.length ? `, interruption at ${run.env.dropouts[0].start} s for ${run.env.dropouts[0].duration} s` : ''}.` },
  ]
}

export function buildReport(run: RunResult, a: Assumptions, generatedAt = new Date().toISOString()): Report {
  const def = EXPERIMENT_BY_ID[run.experimentId]
  const m = run.metrics
  const ev = run.evaluation
  const w = run.world
  return {
    integrityLabel: INTEGRITY_LABEL,
    generatedAt,
    generator: 'Delphylax Engineering Test Simulator',
    run: { runId: run.runId, seed: run.seed, assumptionsHash: run.assumptionsHash, modifiedFromSpec: run.modified, overrides: { ...run.overrides } },
    experiment: { id: def.id, name: def.name, purpose: def.purpose },
    configuration: {
      initialConditions: {
        'Charge (%)': run.initial.soc,
        'Start position (m)': `${run.initial.x}, ${run.initial.y}`,
        'Heading (°)': run.initial.headingDeg,
        'Speed through water (m/s)': run.initial.speed,
        'Lights on': run.initial.lightsOn,
      },
      environment: {
        'Current (m/s)': run.env.currentSpeed,
        'Current flows toward (°, 0 = east)': run.env.currentDirDeg,
        'Water depth (m, scenario)': run.env.depth,
        Light: run.env.ambient,
        'WiFi at reference distance (dBm)': run.env.rssiNominal,
        'WiFi interruptions': run.env.dropouts.length ? run.env.dropouts.map((d) => `${d.start} s for ${d.duration} s`).join('; ') : 'none',
        'LiDAR valid readings (%)': Math.round(run.env.lidarAvailability * 100),
      },
      mission: {
        Kind: run.mission.kind,
        Waypoints: run.mission.waypoints.map((p) => `(${p.x}, ${p.y})`).join(' → '),
        'Target speed (m/s)': run.mission.speed,
        ...(run.mission.openLoop ? { 'Open-loop commands': `L ${run.mission.openLoop.cmdL * 100} %, R ${run.mission.openLoop.cmdR * 100} % for ${run.mission.openLoop.duration} s` } : {}),
        'Time limit (s)': def.duration,
      },
      world: {
        obstacles: w.obstacles.filter((o) => o.kind !== 'building').map((o) => `${o.id}: ${o.label}${o.drifts ? ' (drifting)' : ''}`),
        heatSources: w.heat.map((h) => `${h.id}: ${h.label}, ${h.dT} °C above water${h.visible < 1 ? `, ${Math.round(h.visible * 100)} % visible` : ''} [ground truth: ${h.kind === 'human' ? 'simulated person' : 'not a person'}]`),
        submergedHazards: w.submerged.map((s) => `${s.id}: ${s.label}`),
      },
      sensorInputs: sensorInputs(run, a),
      changedAssumptions: changedAssumptions(a).map((d) => ({ key: d.key, label: d.label, value: a[d.key as keyof Assumptions], default: d.default, unit: d.unit })),
    },
    telemetrySummary: [
      { label: 'Duration', value: `${m.duration.toFixed(1)} s` },
      { label: 'Distance over ground', value: `${m.distance.toFixed(1)} m` },
      { label: 'Mean speed over ground', value: `${m.meanSog.toFixed(2)} m/s` },
      { label: 'Charge (model)', value: `${m.socStart.toFixed(1)} → ${m.socEnd.toFixed(1)} %` },
      { label: 'Charge estimated from voltage, end', value: `${m.socEstEnd.toFixed(1)} %` },
      { label: 'Lowest pack voltage', value: `${m.minVoltage.toFixed(2)} V` },
      { label: 'Max motor command', value: `${m.maxThrottle.toFixed(0)} %` },
      { label: 'Weakest WiFi signal', value: `${m.minRssi.toFixed(0)} dBm` },
      { label: 'Packet loss', value: `${m.meanLoss.toFixed(1)} % (${m.packetsLost} of ${m.packetsSent})` },
      { label: 'Mean / 95th pct latency', value: `${m.meanLatency ?? 'n/a'} / ${m.p95Latency ?? 'n/a'} ms` },
      { label: 'Failsafe events / time', value: `${m.failsafeCount} / ${m.failsafeTime.toFixed(1)} s` },
      { label: 'LiDAR valid readings', value: `${m.lidarAvailability.toFixed(1)} % (${m.lidarUnavailable} unavailable)` },
      { label: 'Forward sonar pings with a reading', value: `${m.sonarAvail.toFixed(1)} %` },
      { label: 'Track error, 95th pct', value: m.p95Xte === null ? 'n/a' : `${m.p95Xte.toFixed(2)} m` },
      { label: 'Displacement by current', value: `${m.driftTotal.toFixed(2)} m` },
      { label: 'Final displacement from start', value: `${m.finalDisp.toFixed(2)} m` },
      { label: 'Contacts', value: `${m.contacts}${m.contactIds.length ? ` (${m.contactIds.join(', ')})` : ''}` },
      { label: 'People confirmed', value: `${m.humansConfirmed} of ${m.humansTotal}` },
      { label: 'False positives', value: String(m.falsePositives) },
      { label: 'Search path covered', value: `${m.coverage.toFixed(0)} %` },
    ],
    expected: def.expected,
    observed: ev.observations,
    criteria: ev.criteria,
    result: ev.result,
    resultNote: ev.capReason,
    conclusion: ev.conclusion,
    limitations: [...def.limitations, ...commonLimitations()],
    recommendations: def.recommendations,
    hardware: hardwareFor(def.dependsOn).map((h) => ({ claimId: h.claimId, feature: h.feature, status: h.stampLabel, stampLabel: h.stampLabel, tested: h.tested, date: h.date, evidence: h.evidence, inThisSimulator: h.simRole })),
    keyEvents: run.events.filter((e) => e.severity !== 'info' || ['heat-confirmed', 'heat-rejected', 'complete', 'home', 'pod-request', 'hold'].includes(e.kind)).slice(0, 60),
  }
}

export const ASSUMPTION_COUNT = ASSUMPTIONS.length
