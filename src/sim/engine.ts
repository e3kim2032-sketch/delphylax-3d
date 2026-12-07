import { assumptionsHash, type Assumptions } from './assumptions'
import { evaluate } from './evaluate'
import { DEG, clamp, hypot, moveShape, pointShapeDistance, shapeCenter, shapeNormal } from './geometry'
import { computeMetrics, type Trackers } from './metrics'
import { Battery, powerShare } from './models/battery'
import { Link } from './models/comms'
import { Controller } from './models/controller'
import { Lidar } from './models/lidar'
import { Sonar } from './models/sonar'
import { stepHull, thrustShare, type HullState } from './models/propulsion'
import { HeatCamera } from './models/thermal'
import { Rng, Wander, deriveSeed } from './rng'
import type { EnvironmentSpec, ExperimentDef, InitialConditions, LidarReading, Obstacle, Overrides, RunResult, Sample, SimEvent, SonarReading } from './types'

/** physics step, s */
export const DT = 0.05
/** telemetry sample interval, s (4 Hz) */
export const SAMPLE_DT = 0.25
/** points along the hull's centre line used for contact checks (the boat is a capsule) */
const CAPSULE = [-1, -0.5, 0, 0.5, 1]

/** apply a student's scenario changes to an experiment's environment and start state */
export function applyOverrides(def: ExperimentDef, o: Overrides): { env: EnvironmentSpec; initial: InitialConditions; modified: boolean } {
  const env = { ...def.env, dropouts: def.env.dropouts.map((d) => ({ ...d })) }
  const initial = { ...def.initial }
  let modified = false
  const set = <K extends keyof EnvironmentSpec>(k: K, v: EnvironmentSpec[K] | undefined) => {
    if (v !== undefined && v !== env[k]) {
      env[k] = v
      modified = true
    }
  }
  set('currentSpeed', o.currentSpeed)
  set('currentDirDeg', o.currentDirDeg)
  set('rssiNominal', o.rssiNominal)
  set('lidarAvailability', o.lidarAvailability)
  set('ambient', o.ambient)
  if (o.soc !== undefined && o.soc !== initial.soc) {
    initial.soc = o.soc
    modified = true
  }
  if (env.ambient === 'night') initial.lightsOn = true
  return { env, initial, modified }
}

/**
 * Run one experiment. Pure: the same (experiment, assumptions, seed, overrides) always
 * returns the same result, sample for sample.
 */
export function simulate(def: ExperimentDef, a: Assumptions, seed: number, overrides: Overrides = {}): RunResult {
  const { env, initial, modified } = applyOverrides(def, overrides)
  const world = def.world
  const mission = def.mission
  const events: SimEvent[] = []
  const log = (t: number, severity: SimEvent['severity'], kind: string, message: string) => events.push({ t: round(t, 2), severity, kind, message })

  // independent random streams
  const rngLink = new Rng(deriveSeed(seed, 'wifi'))
  const rngLidar = new Rng(deriveSeed(seed, 'lidar'))
  const rngHeat = new Rng(deriveSeed(seed, 'heat'))
  const rngOperator = new Rng(deriveSeed(seed, 'operator'))
  const rngEnv = new Rng(deriveSeed(seed, 'environment'))
  const rngSonar = new Rng(deriveSeed(seed, 'sonar'))
  const fade = new Wander(rngEnv, 1.5, 5)
  const gust = new Wander(rngEnv, 1, 8)

  const hull: HullState = { x: initial.x, y: initial.y, psi: initial.headingDeg * DEG, u: initial.speed, r: 0 }
  const battery = new Battery(initial.soc, a)
  const link = new Link(rngLink, a, env.dropouts)
  const lidar = new Lidar(rngLidar, a, env.lidarAvailability, env.lidarBurst)
  const camera = new HeatCamera(rngHeat, a, env.ambient, world.heat.length)
  const sonar = new Sonar(rngSonar, a)
  const controller = new Controller(
    rngOperator,
    a,
    {
      waypoints: mission.waypoints,
      speed: mission.speed,
      launch: world.launch,
      returnHome: mission.kind === 'search',
      openLoop: mission.openLoop,
      pod: mission.pod ? { holdPoint: mission.pod.holdPoint } : undefined,
      night: env.ambient === 'night',
    },
    { x: initial.x, y: initial.y },
  )

  // moving things
  const obstacles: Obstacle[] = world.obstacles.map((o) => ({ ...o, shape: { ...o.shape } }))
  const heatPos = world.heat.map((h) => ({ x: h.x, y: h.y }))
  let pod: { x: number; y: number } | null = null

  const dirRad = env.currentDirDeg * DEG
  const tr: Trackers = {
    socStart: initial.soc,
    minVoltage: battery.vPack,
    lidarReadings: 0,
    lidarUnavailable: 0,
    lidarMisused: 0,
    unknownSlowTime: 0,
    firstEchoT: {},
    contacts: 0,
    contactIds: [],
    minClearance: Object.fromEntries(world.obstacles.map((o) => [o.id, Infinity])),
    driftX: 0,
    driftY: 0,
    distance: 0,
    lightsEnergy: 0,
    totalEnergy: 0,
    submergedPasses: [],
    sonarPings: 0,
    sonarUnavailable: 0,
    sonarEchoT: {},
    submergedMinClear: Object.fromEntries(world.submerged.map((s) => [s.id, Infinity])),
    coverage: 0,
    returnT: null,
    returnedHome: false,
    cutoff: false,
    missionDoneT: null,
    totalPath: controller.totalLength,
    pod: mission.pod ? { requested: false, requestT: null, confirmedBefore: false, released: false, releaseT: null, minDist: null, finalDist: null, withdrawDist: null, releasePoint: null } : null,
    failsafeStarts: [],
    failsafeTime: 0,
    resumes: [],
    rssiMin: Infinity,
    outageStartPos: null,
    outageTravel: null,
  }

  const inContact: Record<string, boolean> = {}
  const passed = new Set<string>()
  let readings: LidarReading[] | null = null
  let ahead: SonarReading = { status: 'unavailable', range: null, hitId: null }
  let depthRead: number | null = null
  let op = { L: 0, R: 0 }
  let applied = { L: 0, R: 0 }
  let mode = controller.mode
  let speedLimit = 1
  let xte: number | null = null
  let unknownSlow = false
  let avoiding = false
  let podRequestAt: number | null = null
  let endAt = def.duration
  let vx = 0
  let vy = 0
  let rssi = env.rssiNominal
  const samples: Sample[] = []
  const cmdEvery = 1 / a.cmdRate
  const scanEvery = 1 / a.lidarRate
  const frameEvery = 1 / a.thermalFps
  const pingEvery = 1 / a.sonarRate
  let nextCmd = 0
  let nextScan = 0
  let nextFrame = 0
  let nextPing = 0
  let nextSample = 0
  const steps = Math.ceil(def.duration / DT)
  const dropout = env.dropouts[0] ?? null
  if (dropout) {
    log(dropout.start, 'warn', 'dropout-start', `Scheduled WiFi interruption begins (${dropout.duration.toFixed(1)} s)`)
    log(dropout.start + dropout.duration, 'info', 'dropout-end', 'Scheduled WiFi interruption ends')
  }

  for (let i = 0; i <= steps; i++) {
    const t = round(i * DT, 4)
    if (t > endAt + 1e-9) break

    // environment: current with slow, bounded variation (±~8 %)
    const g = 1 + 0.08 * clamp(gust.step(DT), -2.5, 2.5)
    const cSpeed = env.currentSpeed * g
    const cx = cSpeed * Math.cos(dirRad)
    const cy = cSpeed * Math.sin(dirRad)

    // WiFi signal at the boat
    const dOp = Math.max(1, hypot(hull.x - world.operator.x, hull.y - world.operator.y))
    rssi = env.rssiNominal - 10 * a.pathLossExp * Math.log10(dOp / a.rssiRefDist) + fade.step(DT)
    tr.rssiMin = Math.min(tr.rssiMin, rssi)

    // LiDAR scan (onboard)
    if (t + 1e-9 >= nextScan) {
      nextScan += scanEvery
      readings = lidar.scan(hull.x + Math.cos(hull.psi) * a.hullLength * 0.5, hull.y + Math.sin(hull.psi) * a.hullLength * 0.5, hull.psi, obstacles)
      for (const b of readings) {
        tr.lidarReadings++
        if (b.status === 'unavailable') {
          tr.lidarUnavailable++
          if (b.range !== null) tr.lidarMisused++
        } else if (b.status === 'echo' && b.hitId && tr.firstEchoT[b.hitId] === undefined) tr.firstEchoT[b.hitId] = t
      }
    }

    // sonars (onboard): the forward one echoes what is under the surface ahead, the down one reads the depth
    if (t + 1e-9 >= nextPing) {
      nextPing += pingEvery
      ahead = sonar.ahead(hull.x + Math.cos(hull.psi) * a.hullLength * 0.5, hull.y + Math.sin(hull.psi) * a.hullLength * 0.5, hull.psi, obstacles, world.submerged)
      depthRead = sonar.depth(env.depth)
      tr.sonarPings++
      if (ahead.status === 'unavailable') tr.sonarUnavailable++
      else if (ahead.status === 'echo' && ahead.hitId && tr.sonarEchoT[ahead.hitId] === undefined) {
        tr.sonarEchoT[ahead.hitId] = t
        const s = world.submerged.find((q) => q.id === ahead.hitId)
        if (s) log(t, 'info', 'sonar-echo', `Forward sonar echo ${(ahead.range as number).toFixed(1)} m ahead: ${s.label} (${s.id}), under the surface`)
      }
    }

    // heat camera frame (onboard picture, modelled detector)
    if (t + 1e-9 >= nextFrame) {
      nextFrame += frameEvery
      camera.frame(t, frameEvery, hull.x + Math.cos(hull.psi) * a.hullLength * 0.45, hull.y + Math.sin(hull.psi) * a.hullLength * 0.45, hull.psi, world.heat, heatPos, obstacles, events)
    }

    // operator station: decide and send a command
    if (t + 1e-9 >= nextCmd) {
      nextCmd += cmdEvery
      const podIdx = mission.pod ? world.heat.findIndex((h) => h.id === mission.pod!.targetId) : -1
      const out = controller.step({
        t,
        dt: cmdEvery,
        x: hull.x,
        y: hull.y,
        psi: hull.psi,
        r: hull.r,
        sog: hypot(vx, vy),
        cx,
        cy,
        socEst: battery.socEst,
        vPack: battery.vPack,
        readings,
        podTargetConfirmed: podIdx >= 0 && camera.tracks[podIdx].state === 'confirmed',
        linkOk: !link.failsafe,
      })
      for (const e of out.events) log(t, e.severity, e.kind, e.message)
      if (readings && out.mode !== 'open-loop') {
        // invariant: when the data ahead is missing, the controller must not drive as if it were clear
        const frontal = readings.filter((b) => Math.abs(b.angle) <= 12 * DEG)
        const share = readings.filter((b) => b.status !== 'unavailable').length / readings.length
        const frontShare = frontal.length ? frontal.filter((b) => b.status !== 'unavailable').length / frontal.length : share
        if ((share < a.unknownThreshold || frontShare < a.unknownThreshold) && !out.unknownSlow && (out.mode === 'follow' || out.mode === 'return')) tr.lidarMisused++
      }
      if (out.unknownSlow && !unknownSlow) log(t, 'warn', 'lidar-unknown', `LiDAR readings missing ahead: path treated as UNKNOWN (not clear); speed limited to ${Math.round(a.unknownCrawl * 100)} %`)
      if (!out.unknownSlow && unknownSlow) log(t, 'info', 'lidar-back', 'LiDAR readings back: speed limit lifted')
      unknownSlow = out.unknownSlow
      avoiding = out.avoiding
      speedLimit = out.speedLimit
      xte = out.xte
      mode = out.mode
      op = { L: out.L, R: out.R }
      if (out.podRequest && tr.pod) {
        tr.pod.requested = true
        tr.pod.requestT = t
        tr.pod.confirmedBefore = true
        podRequestAt = t
      }
      if (out.mode === 'return' && tr.returnT === null) tr.returnT = t
      link.send(t, op.L, op.R, rssi)
    }

    // the robot: newest command received, then the failsafe
    const wasFailsafe = link.failsafe
    const lk = link.update(t)
    if (lk.failsafeStarted) {
      tr.failsafeStarts.push(t)
      log(t, 'critical', 'failsafe', a.failsafePolicy === 0 ? `No command for ${a.linkTimeout.toFixed(1)} s: failsafe stopped both thrusters (proposed behaviour)` : `No command for ${a.linkTimeout.toFixed(1)} s: holding the last command (proposed behaviour)`)
    }
    if (lk.resumed) {
      tr.resumes.push(t)
      log(t, 'info', 'link-resumed', 'Commands reaching the robot again: failsafe cleared')
    }
    if (wasFailsafe || link.failsafe) tr.failsafeTime += DT

    // outage travel (first scheduled dropout)
    if (dropout) {
      if (tr.outageStartPos === null && t >= dropout.start) tr.outageStartPos = { x: hull.x, y: hull.y }
      if (tr.outageTravel === null && tr.outageStartPos && t >= dropout.start + dropout.duration) tr.outageTravel = hypot(hull.x - tr.outageStartPos.x, hull.y - tr.outageStartPos.y)
    }

    let L = link.L
    let R = link.R
    // channel imbalance (thruster-imbalance test, after the open-loop phase)
    if (mission.openLoop && controller.mode !== 'open-loop') R *= mission.openLoop.channelGainR

    // onboard guard: a valid LiDAR echo straight in front of the hull, closer than the stop
    // distance, cancels forward thrust (steering still works)
    if (readings) {
      const close = readings.some((b) => b.status === 'echo' && b.range !== null && Math.abs(b.angle) < 60 * DEG && b.range * Math.cos(b.angle) < a.stopDist && Math.abs(b.range * Math.sin(b.angle)) < a.beam / 2 + 0.1)
      if (close) {
        const fwd = (L + R) / 2
        if (fwd > 0) {
          const brake = hull.u > 0.1 ? 0.15 : 0
          L -= fwd + brake
          R -= fwd + brake
        }
      }
    }
    if (battery.cutoff) {
      L = 0
      R = 0
      if (!tr.cutoff) {
        tr.cutoff = true
        controller.stop('cutoff')
        mode = 'cutoff'
        log(t, 'critical', 'cutoff', `Pack voltage under ${(a.lvcCell * 3).toFixed(2)} V: low-voltage cutoff, thrusters off`)
        endAt = Math.min(endAt, t + 5)
      }
    }
    if (controller.mode === 'complete' && mission.kind !== 'pod-release') {
      L = 0
      R = 0
    }
    if (controller.mode === 'complete' && tr.missionDoneT === null) {
      tr.missionDoneT = t
      if (mission.kind !== 'pod-release') endAt = Math.min(endAt, t + 1.5)
    }
    applied = { L: clamp(L, -1, 1), R: clamp(R, -1, 1) }

    // thrust and power
    const TL = thrustShare(applied.L, battery.vPack, a.reverseEff)
    const TR = thrustShare(applied.R, battery.vPack, a.reverseEff, a.rightStrength)
    const pw = powerShare(TL, TR, initial.lightsOn, a)
    battery.step(DT, pw.total)
    tr.minVoltage = Math.min(tr.minVoltage, battery.vPack)
    tr.totalEnergy += pw.total * DT
    tr.lightsEnergy += pw.lights * DT

    // move
    const px = hull.x
    const py = hull.y
    const v = stepHull(hull, TL, TR, cx, cy, DT, a)
    vx = v.vx
    vy = v.vy
    hull.x = clamp(hull.x, 0.3, world.width - 0.3)
    hull.y = clamp(hull.y, 0.3, world.height - 0.3)
    tr.distance += hypot(hull.x - px, hull.y - py)
    tr.driftX += cx * DT
    tr.driftY += cy * DT

    // drifting debris and warm objects
    for (const o of obstacles) {
      if (!o.drifts) continue
      const c = shapeCenter(o.shape)
      o.shape = moveShape(o.shape, c.x + cx * DT, c.y + cy * DT)
    }
    world.heat.forEach((h, k) => {
      if (h.drifts) {
        heatPos[k].x += cx * DT
        heatPos[k].y += cy * DT
      }
    })

    // contact and clearance (boat as a capsule along its centre line)
    const half = Math.max(0, a.hullLength / 2 - a.beam / 2)
    const rad = a.beam / 2
    for (const o of obstacles) {
      // far away: a cheap lower bound is enough (it only matters for the closest approach)
      const lower = pointShapeDistance(hull.x, hull.y, o.shape) - a.hullLength / 2
      if (lower > 2) {
        if (lower < tr.minClearance[o.id]) tr.minClearance[o.id] = lower
        continue
      }
      let best = Infinity
      let bx = 0
      let by = 0
      for (const k of CAPSULE) {
        const qx = hull.x + Math.cos(hull.psi) * half * k
        const qy = hull.y + Math.sin(hull.psi) * half * k
        const d = pointShapeDistance(qx, qy, o.shape)
        if (d < best) {
          best = d
          bx = qx
          by = qy
        }
      }
      const clearance = best - rad
      tr.minClearance[o.id] = Math.min(tr.minClearance[o.id], clearance)
      if (clearance < 0) {
        if (!inContact[o.id]) {
          inContact[o.id] = true
          tr.contacts++
          tr.contactIds.push(o.id)
          log(t, 'critical', 'contact', `CONTACT with ${o.label} (${o.id}) at ${hypot(vx, vy).toFixed(2)} m/s`)
        }
        const n = shapeNormal(bx, by, o.shape)
        hull.x += n.x * -clearance
        hull.y += n.y * -clearance
        hull.u *= 0.3
        hull.r *= 0.5
      } else if (clearance > 0.1) inContact[o.id] = false
    }

    // submerged hazards: LiDAR sees only above the water; the forward sonar can echo them
    for (const s of world.submerged) {
      const clear = hypot(hull.x - s.x, hull.y - s.y) - s.r - rad
      tr.submergedMinClear[s.id] = Math.min(tr.submergedMinClear[s.id], clear)
      if (!passed.has(s.id) && clear < 0) {
        passed.add(s.id)
        tr.submergedPasses.push(s.id)
        log(t, 'warn', 'submerged', tr.sonarEchoT[s.id] === undefined ? `Passed over ${s.label} (${s.id}) with no forward sonar echo before it` : `Passed over ${s.label} (${s.id}) after a forward sonar echo`)
      }
    }

    // Pod: placeholder actuation, then drift
    if (tr.pod && podRequestAt !== null && !tr.pod.released && t >= podRequestAt + a.podDelay) {
      tr.pod.released = true
      tr.pod.releaseT = t
      pod = { x: hull.x - Math.cos(hull.psi) * a.hullLength * 0.5, y: hull.y - Math.sin(hull.psi) * a.hullLength * 0.5 }
      tr.pod.releasePoint = { x: hull.x, y: hull.y }
      log(t, 'warn', 'pod-release', `Pod released (SIMULATED) after ${a.podDelay.toFixed(1)} s`)
      controller.startWithdraw({ x: hull.x, y: hull.y })
      endAt = Math.min(def.duration, t + 22)
    }
    if (pod) {
      pod.x += cx * DT
      pod.y += cy * DT
      const ti = world.heat.findIndex((h) => h.id === mission.pod?.targetId)
      if (ti >= 0 && tr.pod) {
        const d = hypot(pod.x - heatPos[ti].x, pod.y - heatPos[ti].y)
        if (tr.pod.minDist === null || d < tr.pod.minDist) {
          if (d <= 0.6 && (tr.pod.minDist === null || tr.pod.minDist > 0.6)) log(t, 'info', 'pod-reach', `Pod within ${d.toFixed(2)} m of the simulated person: within reach`)
          tr.pod.minDist = d
        }
        tr.pod.finalDist = d
      }
    }

    // telemetry sample
    if (t + 1e-9 >= nextSample) {
      nextSample += SAMPLE_DT
      const ro = camera.readout()
      const valid = readings ? readings.filter((b) => b.status !== 'unavailable').length : 0
      let lidarMin: number | null = null
      if (readings) for (const b of readings) if (b.status === 'echo' && b.range !== null && (lidarMin === null || b.range < lidarMin)) lidarMin = b.range
      samples.push({
        t: round(t, 2),
        x: round(hull.x, 3),
        y: round(hull.y, 3),
        psi: round(hull.psi, 4),
        u: round(hull.u, 3),
        sog: round(hypot(vx, vy), 3),
        r: round(hull.r, 4),
        opL: round(op.L * 100, 1),
        opR: round(op.R * 100, 1),
        cmdL: round(applied.L * 100, 1),
        cmdR: round(applied.R * 100, 1),
        soc: round(battery.soc, 2),
        socEst: round(battery.socEst, 2),
        vPack: round(battery.vPack, 3),
        rssi: round(rssi, 1),
        loss: round(link.recentLoss(), 1),
        latency: link.recentLatency() === null ? null : round(link.recentLatency() as number, 0),
        link: link.failsafe || link.inDropout(t) ? 'lost' : link.recentLoss() > 5 || (link.recentLatency() ?? 0) > 150 ? 'degraded' : 'ok',
        failsafe: link.failsafe,
        heatConf: round(ro.conf, 3),
        heatLabel: ro.label,
        heatStates: camera.tracks.map((k) => k.state),
        heatConfs: camera.tracks.map((k) => round(k.conf, 3)),
        heatPos: heatPos.flatMap((p) => [round(p.x, 3), round(p.y, 3)]),
        lidarAvail: readings ? round(valid / readings.length, 3) : 0,
        lidarMin: lidarMin === null ? null : round(lidarMin, 2),
        beams: readings ? readings.map((b) => ({ ...b, range: b.range === null ? null : round(b.range, 2), angle: round(b.angle, 4) })) : [],
        sonar: { status: ahead.status, range: ahead.range === null ? null : round(ahead.range, 2) },
        depthRead: depthRead === null ? null : round(depthRead, 2),
        obsPos: obstacles.flatMap((o) => {
          const c = shapeCenter(o.shape)
          return [round(c.x, 3), round(c.y, 3)]
        }),
        currentSpeed: round(cSpeed, 3),
        drift: round(hypot(tr.driftX, tr.driftY), 3),
        disp: round(hypot(hull.x - initial.x, hull.y - initial.y), 3),
        xte: xte === null ? null : round(xte, 3),
        mode,
        avoiding,
        speedLimit: round(speedLimit, 2),
        pod: pod ? { x: round(pod.x, 3), y: round(pod.y, 3) } : null,
        lightsOn: initial.lightsOn,
      })
    }
    if (controller.mode !== 'complete' && controller.mode !== 'cutoff' && unknownSlow) tr.unknownSlowTime += DT
  }

  // end of run
  const last = samples[samples.length - 1]
  tr.coverage = controller.coverage()
  tr.returnT = controller.returnT ?? tr.returnT
  tr.returnedHome = tr.returnT !== null && last !== undefined && hypot(last.x - world.launch.x, last.y - world.launch.y) <= 1.6
  if (tr.pod && tr.pod.releasePoint && last) {
    const ti = world.heat.findIndex((h) => h.id === mission.pod?.targetId)
    tr.pod.withdrawDist = ti >= 0 ? hypot(last.x - heatPos[ti].x, last.y - heatPos[ti].y) : null
  }
  if (mission.kind === 'pod-release' && tr.pod && !tr.pod.requested) log(last?.t ?? def.duration, 'critical', 'pod-abort', 'Pod release never requested: its conditions were not all met before the time limit')
  if (controller.mode !== 'complete' && controller.mode !== 'cutoff' && mission.kind !== 'pod-release' && tr.missionDoneT === null) log(last?.t ?? def.duration, 'warn', 'timeout', 'Time limit reached before the planned path was finished')

  events.sort((p, q) => p.t - q.t)
  const metrics = computeMetrics({ samples, events, tracks: camera.tracks, world, mission, env, a, tr, link, heatPos, def })
  const evaluation = evaluate(def, metrics)
  return {
    runId: `${def.id}-s${seed}-${assumptionsHash(a)}${modified ? '-mod' : ''}`,
    experimentId: def.id,
    seed,
    assumptionsHash: assumptionsHash(a),
    modified,
    overrides: { ...overrides },
    samples,
    events,
    metrics,
    evaluation,
    world,
    env,
    initial,
    mission,
  }
}

function round(v: number, digits: number): number {
  const f = 10 ** digits
  return Math.round(v * f) / f
}
