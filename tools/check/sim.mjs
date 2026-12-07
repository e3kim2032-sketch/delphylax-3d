// Headless check of the simulation engine (src/sim): runs all 15 experiments, checks they
// are deterministic, that the physical relationships point the right way, and that the
// integrity rules hold (labels, unavailable LiDAR and sonar data, tilt, Pod).
//
// usage: node tools/check/sim.mjs [--table]
// Loads the TypeScript sources through Vite (already a dev dependency); nothing is built.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' })
let failed = 0
const check = (name, fn) => {
  try {
    fn()
    console.log(`  ok   ${name}`)
  } catch (e) {
    failed++
    console.log(`  FAIL ${name}\n       ${e.message.split('\n').join('\n       ')}`)
  }
}

try {
  const sim = await server.ssrLoadModule('/src/sim/index.ts')
  const { EXPERIMENTS, DEFAULT_ASSUMPTIONS: A, simulate, buildReport, reportsToCsv, reportsToJson, telemetryToCsv, INTEGRITY_LABEL } = sim
  const SEED = 20261207

  console.log('\nRunning all 15 experiments (seed %d, default assumptions)\n', SEED)
  const runs = {}
  for (const def of EXPERIMENTS) {
    const t0 = performance.now()
    const run = simulate(def, A, SEED)
    const ms = performance.now() - t0
    runs[def.slug] = run
    const ev = run.evaluation
    console.log(`${def.id}  ${def.name.padEnd(34)} ${ev.result.padEnd(8)} ${String(Math.round(ms)).padStart(4)} ms  ${run.samples.length} samples`)
    if (process.argv.includes('--table')) for (const c of ev.criteria) console.log(`             ${c.result.padEnd(8)} ${c.label}: ${c.value}`)
  }

  console.log('\nStructure')
  check('exactly 15 experiments with unique ids DLX-SIM-01..15', () => {
    assert.equal(EXPERIMENTS.length, 15)
    assert.deepEqual(
      EXPERIMENTS.map((e) => e.id),
      Array.from({ length: 15 }, (_, i) => `DLX-SIM-${String(i + 1).padStart(2, '0')}`),
    )
  })
  const site = await server.ssrLoadModule('/src/data/site.ts')
  check('the site menu shows the real number of experiments', () => assert.equal(site.SIMULATOR.experiments, EXPERIMENTS.length))
  check('every experiment has every required part', () => {
    for (const e of EXPERIMENTS) {
      for (const k of ['name', 'purpose', 'initial', 'env', 'world', 'mission', 'expected', 'criteria', 'limitations', 'recommendations']) assert.ok(e[k], `${e.id} missing ${k}`)
      assert.ok(e.expected.length && e.criteria.length && e.recommendations.length, `${e.id} has an empty list`)
    }
  })

  console.log('\nDeterminism')
  check('same inputs and seed give identical results (all 15)', () => {
    for (const def of EXPERIMENTS) {
      const again = simulate(def, A, SEED)
      const a = runs[def.slug]
      assert.equal(JSON.stringify(again.samples), JSON.stringify(a.samples), `${def.id} samples differ`)
      assert.equal(JSON.stringify(again.events), JSON.stringify(a.events), `${def.id} events differ`)
      assert.equal(JSON.stringify(again.metrics), JSON.stringify(a.metrics), `${def.id} metrics differ`)
    }
  })
  check('a different seed changes the noise (controlled variability)', () => {
    const b = simulate(EXPERIMENTS[3], A, SEED + 1)
    assert.notEqual(JSON.stringify(b.samples), JSON.stringify(runs['weak-wifi'].samples))
  })
  check('no Math.random anywhere in the engine', () => {
    const dir = new URL('../../src/sim/', import.meta.url)
    const files = readdirSync(dir, { recursive: true }).filter((f) => String(f).endsWith('.ts'))
    assert.ok(files.length > 10)
    for (const f of files) assert.ok(readFileSync(new URL(String(f), dir), 'utf8').match(/Math\.random\s*\(/) === null, `${f} calls Math.random`)
  })

  console.log('\nPhysical relationships')
  const base = runs.baseline.metrics
  check('stronger current gives more displacement from the current', () => assert.ok(runs['strong-current'].metrics.driftTotal > 5 * base.driftTotal, `${runs['strong-current'].metrics.driftTotal} vs ${base.driftTotal}`))
  check('stronger current needs more throttle', () => assert.ok(runs['strong-current'].metrics.meanThrottle > base.meanThrottle * 1.1, `${runs['strong-current'].metrics.meanThrottle} vs ${base.meanThrottle}`))
  check('weak WiFi raises latency and packet loss', () => {
    const w = runs['weak-wifi'].metrics
    assert.ok(w.meanLatency > base.meanLatency, `${w.meanLatency} vs ${base.meanLatency}`)
    assert.ok(w.meanLoss > base.meanLoss, `${w.meanLoss} vs ${base.meanLoss}`)
  })
  check('low battery: lower voltage, less thrust available', () => {
    const b = runs.battery.metrics
    assert.ok(b.minVoltage < base.minVoltage)
    assert.ok(b.minThrustAvailable < base.minThrustAvailable)
  })
  check('charge estimated from loaded voltage reads lower than the model charge while driving', () => {
    const s = runs.baseline.samples.find((x) => x.t === 30)
    assert.ok(s.socEst < s.soc, `${s.socEst} vs ${s.soc}`)
  })
  check('60 % left / 45 % right turns the boat right (clockwise)', () => assert.ok(runs.imbalance.metrics.openLoop.yawRateDegS < -1))
  check('WiFi dropout triggers the configured failsafe and thrusters stop', () => {
    const r = runs['wifi-dropout']
    assert.ok(r.metrics.failsafeDelay !== null && r.metrics.failsafeDelay <= A.linkTimeout + 0.2)
    const during = r.samples.filter((s) => s.t > 15 + A.linkTimeout + 0.3 && s.t < 19.9)
    assert.ok(during.length && during.every((s) => s.cmdL === 0 && s.cmdR === 0 && s.failsafe))
  })
  check('failsafe "hold last command" policy keeps the thrusters running', () => {
    const r = simulate(EXPERIMENTS[4], { ...A, failsafePolicy: 1 }, SEED)
    const during = r.samples.filter((s) => s.t > 17 && s.t < 19.9)
    assert.ok(during.some((s) => s.cmdL !== 0 || s.cmdR !== 0))
  })
  check('a lower assumed top speed needs more throttle for the same search', () => {
    const slow = simulate(EXPERIMENTS[0], { ...A, vmax: 0.9 }, SEED).metrics.meanThrottle
    const fast = simulate(EXPERIMENTS[0], { ...A, vmax: 1.6 }, SEED).metrics.meanThrottle
    assert.ok(slow > fast * 1.3, `${slow} vs ${fast}`)
  })

  console.log('\nSensors and integrity rules')
  check('missing LiDAR data is unavailable, never a distance, and never treated as clear', () => {
    for (const r of Object.values(runs)) {
      for (const s of r.samples) for (const b of s.beams) if (b.status === 'unavailable') assert.equal(b.range, null)
      assert.equal(r.metrics.lidarMisused, 0, `${r.experimentId} used missing data`)
    }
    assert.ok(runs['lidar-uncertainty'].metrics.lidarAvailability < 75)
    assert.ok(runs['lidar-uncertainty'].metrics.unknownSlowTime > 0)
  })
  check('a sonar ping with no reading carries no distance', () => {
    for (const r of Object.values(runs)) for (const s of r.samples) if (s.sonar.status !== 'echo') assert.equal(s.sonar.range, null)
    assert.ok(Object.values(runs).some((r) => r.samples.some((s) => s.sonar.status === 'unavailable')))
    assert.ok(Object.values(runs).some((r) => r.samples.some((s) => s.depthRead === null)))
  })
  check('the forward sonar echoes the submerged bollard ahead of the boat in the baseline search', () => {
    const r = runs.baseline
    const echo = r.metrics.sonarEchoT.S1
    assert.ok(echo !== undefined, 'no echo from S1')
    const pass = r.events.find((e) => e.kind === 'submerged')
    if (pass) assert.ok(echo < pass.t, `echo ${echo} not before pass ${pass.t}`)
  })
  check('the down sonar reads the scenario depth, with noise', () => {
    const d = runs.baseline.samples.map((s) => s.depthRead).filter((x) => x !== null)
    const mean = d.reduce((p, q) => p + q, 0) / d.length
    assert.ok(Math.abs(mean - runs.baseline.env.depth) < 0.02, `mean ${mean}`)
  })
  check('the warm object is never counted as a person detection', () => {
    const m = runs['false-positive'].metrics
    assert.equal(m.falsePositives, 0)
    assert.notEqual(m.heat.find((h) => h.id === 'W1').finalState, 'confirmed')
  })
  check('false positives are separated from real detections in the metrics', () => {
    const m = runs['false-positive'].metrics
    assert.equal(m.humansConfirmed, m.heat.filter((h) => h.kind === 'human' && h.finalState === 'confirmed').length)
  })
  check('Pod release is never PASS and is labelled simulated', () => {
    const r = runs.pod
    assert.notEqual(r.evaluation.result, 'PASS')
    assert.ok(r.evaluation.capReason && /not built/.test(r.evaluation.capReason))
    assert.ok(r.events.some((e) => e.kind === 'pod-release' && /SIMULATED/.test(e.message)))
  })
  const reports = EXPERIMENTS.map((d) => buildReport(runs[d.slug], A, '2026-12-07T00:00:00.000Z'))
  check('every report carries the integrity label, both sonars modelled, the fish finder unused and the tilt limitation', () => {
    for (const r of reports) {
      assert.equal(r.integrityLabel, INTEGRITY_LABEL)
      const input = (name) => r.configuration.sensorInputs.find((s) => s.sensor === name)?.state
      assert.equal(input('Sonar, forward (SEN0599)'), 'modelled')
      assert.equal(input('Sonar, down (SEN0599)'), 'modelled')
      assert.equal(input('Fish finder'), 'not used')
      assert.ok(r.limitations.some((l) => /tip-over/.test(l)), `${r.experiment.id} lacks the tilt limitation`)
      assert.ok(r.recommendations.length > 0)
    }
  })

  console.log('\nExports')
  check('CSV of all 15: header + 15 rows, label in every row', () => {
    const csv = reportsToCsv(reports)
    const lines = csv.trim().split('\r\n')
    assert.ok(lines.length >= 16)
    const rows = csv.split('\r\n').filter((l) => l.startsWith(INTEGRITY_LABEL))
    assert.equal(rows.length, 15)
  })
  check('JSON of all 15 parses and starts with the label', () => {
    const j = JSON.parse(reportsToJson(reports, A))
    assert.equal(j.integrityLabel, INTEGRITY_LABEL)
    assert.equal(j.reports.length, 15)
    assert.ok(j.assumptions.every((a) => a.verified === false))
  })
  check('telemetry CSV marks missing LiDAR and sonar readings, never as a distance', () => {
    const csv = telemetryToCsv(runs['lidar-uncertainty'])
    assert.ok(csv.includes('UNAVAILABLE'))
    assert.ok(csv.split('\r\n')[0].includes('sonar_ahead_m,sonar_depth_m'))
    assert.ok(csv.includes('NO READING'))
  })

  const tally = (r) => EXPERIMENTS.filter((d) => runs[d.slug].evaluation.result === r).length
  console.log(`\nResults: ${tally('PASS')} PASS, ${tally('WARNING')} WARNING, ${tally('FAIL')} FAIL (synthetic)`)
} finally {
  await server.close()
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed')
process.exit(failed ? 1 : 0)
