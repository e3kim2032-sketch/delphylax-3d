import type { Assumptions } from './assumptions'
import { hypot, pathLength } from './geometry'
import { V_FULL } from './models/battery'
import type { Link } from './models/comms'
import type { HeatTrack } from './models/thermal'
import type { EnvironmentSpec, ExperimentDef, HeatOutcome, Metrics, MissionSpec, Sample, SimEvent, Vec, WorldSpec } from './types'

/** running totals the engine keeps while it steps */
export interface Trackers {
  socStart: number
  minVoltage: number
  lidarReadings: number
  lidarUnavailable: number
  lidarMisused: number
  unknownSlowTime: number
  firstEchoT: Record<string, number>
  contacts: number
  contactIds: string[]
  minClearance: Record<string, number>
  driftX: number
  driftY: number
  distance: number
  lightsEnergy: number
  totalEnergy: number
  submergedPasses: string[]
  sonarPings: number
  sonarUnavailable: number
  sonarEchoT: Record<string, number>
  submergedMinClear: Record<string, number>
  coverage: number
  returnT: number | null
  returnedHome: boolean
  cutoff: boolean
  missionDoneT: number | null
  totalPath: number
  pod: {
    requested: boolean
    requestT: number | null
    confirmedBefore: boolean
    released: boolean
    releaseT: number | null
    minDist: number | null
    finalDist: number | null
    withdrawDist: number | null
    releasePoint: Vec | null
  } | null
  failsafeStarts: number[]
  failsafeTime: number
  resumes: number[]
  rssiMin: number
  outageStartPos: Vec | null
  outageTravel: number | null
}

interface MetricsInput {
  samples: Sample[]
  events: SimEvent[]
  tracks: HeatTrack[]
  world: WorldSpec
  mission: MissionSpec
  env: EnvironmentSpec
  a: Assumptions
  tr: Trackers
  link: Link
  heatPos: Vec[]
  def: ExperimentDef
}

const mean = (xs: number[]): number | null => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null)

export function percentile(xs: number[], p: number): number | null {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b)
  const i = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))
  return s[i]
}

export function computeMetrics(inp: MetricsInput): Metrics {
  const { samples, tracks, world, mission, env, a, tr, link } = inp
  const last = samples[samples.length - 1]
  const duration = last ? last.t : 0

  const latencies = samples.map((s) => s.latency).filter((v): v is number => v !== null)
  const following = samples.filter((s) => s.xte !== null && (s.mode === 'follow' || s.mode === 'return'))
  const xtes = following.map((s) => s.xte as number)

  const heat: HeatOutcome[] = world.heat.map((h, i) => {
    const k = tracks[i]
    return {
      id: h.id,
      label: h.label,
      kind: h.kind,
      dT: h.dT,
      visible: h.visible,
      finalState: k.state,
      firstCandidateT: k.firstCandidateT,
      firstCandidateRange: k.firstCandidateRange === null ? null : round2(k.firstCandidateRange),
      confirmT: k.confirmT,
      confirmRange: k.confirmRange === null ? null : round2(k.confirmRange),
      rejectT: k.rejectT,
      maxConf: round3(k.maxConf),
      candidateTime: round2(k.candidateTime),
    }
  })
  const humans = heat.filter((h) => h.kind === 'human')

  // first scheduled dropout: failsafe delay and recovery
  const drop = env.dropouts[0] ?? null
  let failsafeDelay: number | null = null
  let recoveryTime: number | null = null
  if (drop) {
    const fs = inp.tr.failsafeStarts.find((t) => t >= drop.start - 1e-9)
    failsafeDelay = fs === undefined ? null : round2(fs - drop.start)
    const end = drop.start + drop.duration
    const res = inp.tr.resumes.find((t) => t >= end - 1e-9)
    recoveryTime = res === undefined ? null : round2(res - end)
  }

  // open-loop phase (thruster imbalance)
  let openLoop: Metrics['openLoop'] = null
  let trim: number | null = null
  let closedLoopP95Xte: number | null = null
  if (mission.openLoop) {
    const ol = mission.openLoop
    const s0 = samples[0]
    const at10 = samples.find((s) => s.t >= Math.min(10, ol.duration))
    const steady = samples.filter((s) => s.t >= 4 && s.t <= ol.duration)
    const r = mean(steady.map((s) => s.r)) ?? 0
    const v = mean(steady.map((s) => s.sog)) ?? 0
    if (s0 && at10) {
      const hx = Math.cos(s0.psi)
      const hy = Math.sin(s0.psi)
      const lateral = (at10.x - s0.x) * -hy + (at10.y - s0.y) * hx
      openLoop = {
        yawRateDegS: round2((r * 180) / Math.PI),
        turnRadius: Math.abs(r) > 1e-3 ? round2(v / Math.abs(r)) : null,
        headingChange10s: round2(((at10.psi - s0.psi) * 180) / Math.PI),
        lateral10s: round2(lateral),
      }
    }
    const settled = samples.filter((s) => s.t >= ol.duration + 12 && s.mode === 'follow')
    trim = settled.length ? round2(mean(settled.map((s) => (s.opR - s.opL) / 2)) as number) : null
    closedLoopP95Xte = percentile(settled.map((s) => s.xte ?? 0), 95)
  }

  const maxCmd = samples.map((s) => Math.max(Math.abs(s.cmdL), Math.abs(s.cmdR)))
  const plannedLen = pathLength([{ x: inp.def.initial.x, y: inp.def.initial.y }, ...mission.waypoints])

  const pod = tr.pod
    ? {
        requested: tr.pod.requested,
        requestT: tr.pod.requestT,
        confirmedBefore: tr.pod.confirmedBefore,
        released: tr.pod.released,
        minDist: tr.pod.minDist === null ? null : round2(tr.pod.minDist),
        finalDist: tr.pod.finalDist === null ? null : round2(tr.pod.finalDist),
        withdrawDist: tr.pod.withdrawDist === null ? null : round2(tr.pod.withdrawDist),
      }
    : null

  const minClearance: Record<string, number> = {}
  for (const [k, v] of Object.entries(tr.minClearance)) minClearance[k] = Number.isFinite(v) ? round2(v) : 99

  return {
    duration,
    distance: round2(tr.distance),
    meanSog: round2(mean(samples.map((s) => s.sog)) ?? 0),
    socStart: round2(tr.socStart),
    socEnd: last ? last.soc : tr.socStart,
    socEstEnd: last ? last.socEst : tr.socStart,
    energyUsed: round2(tr.socStart - (last ? last.soc : tr.socStart)),
    minVoltage: round2(tr.minVoltage),
    minThrustAvailable: round2(100 * (tr.minVoltage / V_FULL) ** 2),
    meanLatency: latencies.length ? Math.round(mean(latencies) as number) : null,
    p95Latency: percentile(latencies, 95),
    meanLoss: link.packetsSent ? round2((100 * link.packetsLost) / link.packetsSent) : 0,
    maxLoss: samples.length ? Math.max(...samples.map((s) => s.loss)) : 0,
    minRssi: round2(tr.rssiMin),
    packetsSent: link.packetsSent,
    packetsLost: link.packetsLost,
    maxCommandGap: round2(link.maxGap),
    failsafeCount: tr.failsafeStarts.length,
    failsafeTime: round2(tr.failsafeTime),
    failsafeDelay,
    recoveryTime,
    outageTravel: tr.outageTravel === null ? null : round2(tr.outageTravel),
    lidarAvailability: tr.lidarReadings ? round2((100 * (tr.lidarReadings - tr.lidarUnavailable)) / tr.lidarReadings) : 0,
    lidarUnavailable: tr.lidarUnavailable,
    lidarReadings: tr.lidarReadings,
    lidarMisused: tr.lidarMisused,
    unknownSlowTime: round2(tr.unknownSlowTime),
    firstEchoT: tr.firstEchoT,
    maxXte: xtes.length ? round2(Math.max(...xtes)) : null,
    p95Xte: percentile(xtes, 95),
    rmsXte: xtes.length ? round2(Math.sqrt(xtes.reduce((s, x) => s + x * x, 0) / xtes.length)) : null,
    driftTotal: round2(hypot(tr.driftX, tr.driftY)),
    finalDisp: last ? last.disp : 0,
    contacts: tr.contacts,
    contactIds: tr.contactIds,
    minClearance,
    coverage: round2(100 * tr.coverage),
    missionComplete: tr.missionDoneT !== null && !tr.returnT,
    returnTriggered: tr.returnT !== null,
    returnT: tr.returnT,
    returnedHome: tr.returnedHome,
    cutoff: tr.cutoff,
    heat,
    humansTotal: humans.length,
    humansConfirmed: humans.filter((h) => h.finalState === 'confirmed').length,
    falsePositives: heat.filter((h) => h.kind !== 'human' && h.finalState === 'confirmed').length,
    correctRejections: heat.filter((h) => h.kind !== 'human' && h.finalState === 'rejected').length,
    maxThrottle: maxCmd.length ? Math.max(...maxCmd) : 0,
    meanThrottle: following.length ? round2(mean(following.map((s) => (Math.abs(s.cmdL) + Math.abs(s.cmdR)) / 2)) as number) : 0,
    saturatedShare: maxCmd.length ? round2((100 * maxCmd.filter((c) => c >= 95).length) / maxCmd.length) : 0,
    lightsEnergyShare: tr.totalEnergy > 0 ? round2((100 * tr.lightsEnergy) / tr.totalEnergy) : 0,
    submergedPasses: tr.submergedPasses,
    sonarEchoT: tr.sonarEchoT,
    submergedMinClear: Object.fromEntries(Object.entries(tr.submergedMinClear).map(([k, v]) => [k, round2(v)])),
    sonarAvail: tr.sonarPings ? round2((100 * (tr.sonarPings - tr.sonarUnavailable)) / tr.sonarPings) : 0,
    openLoop,
    trim,
    closedLoopP95Xte: closedLoopP95Xte === null ? null : round2(closedLoopP95Xte),
    pod,
    nominalTransitTime: round2(plannedLen / mission.speed),
    transitTime: tr.missionDoneT,
    operatorNoise: env.ambient === 'night' ? a.operatorNoiseNight : a.operatorNoiseDay,
  }
}

const round2 = (v: number) => Math.round(v * 100) / 100
const round3 = (v: number) => Math.round(v * 1000) / 1000
