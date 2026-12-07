import type { Criterion, EnvironmentSpec, ExperimentDef, HeatOutcome, InitialConditions, Metrics, ResultClass } from './types'
import { LAUNCH, SEARCH_LANES, debris, person, searchWorld, street, warmObject } from './worlds'

/**
 * The 15 experiments. Every one has the same shape (ExperimentDef): what is set up,
 * what should happen, how it is judged, and what it cannot tell us.
 *
 * Acceptance thresholds are the team's proposed requirements, not measured limits. The
 * results only say how the MODEL behaves under these assumptions.
 */

/* ------------------------------------------------------------------ */
/* helpers                                                              */
/* ------------------------------------------------------------------ */

type V = number | boolean | null

const fmt =
  (unit: string, digits = 2) =>
  (v: V): string =>
    v === null ? 'not measured' : typeof v === 'boolean' ? (v ? 'yes' : 'no') : `${v.toFixed(digits)}${unit ? ` ${unit}` : ''}`

function atMost(id: string, label: string, unit: string, pass: number, warn: number | null, measure: (m: Metrics) => number | null, digits = 2, above: ResultClass = 'FAIL'): Criterion {
  return {
    id,
    label,
    threshold: warn === null ? `PASS ≤ ${pass} ${unit}, otherwise ${above}` : `PASS ≤ ${pass} ${unit}; WARNING ≤ ${warn} ${unit}; ${above} above`,
    measure,
    format: fmt(unit, digits),
    judge: (v) => (v === null ? 'WARNING' : (v as number) <= pass ? 'PASS' : warn !== null && (v as number) <= warn ? 'WARNING' : above),
  }
}

function atLeast(id: string, label: string, unit: string, pass: number, warn: number | null, measure: (m: Metrics) => number | null, digits = 2, below: ResultClass = 'FAIL'): Criterion {
  return {
    id,
    label,
    threshold: warn === null ? `PASS ≥ ${pass} ${unit}, otherwise ${below}` : `PASS ≥ ${pass} ${unit}; WARNING ≥ ${warn} ${unit}; ${below} below`,
    measure,
    format: fmt(unit, digits),
    judge: (v) => (v === null ? 'WARNING' : (v as number) >= pass ? 'PASS' : warn !== null && (v as number) >= warn ? 'WARNING' : below),
  }
}

function isTrue(id: string, label: string, measure: (m: Metrics) => boolean | null, otherwise: ResultClass, threshold = 'PASS if yes'): Criterion {
  return { id, label, threshold: `${threshold}, otherwise ${otherwise}`, measure, format: fmt(''), judge: (v) => (v === true ? 'PASS' : otherwise) }
}

const noContact = atMost('contacts', 'Contacts with obstacles', '', 0, null, (m) => m.contacts, 0)
const heat = (m: Metrics, id: string): HeatOutcome | undefined => m.heat.find((h) => h.id === id)
const f1 = (v: number | null | undefined) => (v === null || v === undefined ? 'n/a' : v.toFixed(1))
const f2 = (v: number | null | undefined) => (v === null || v === undefined ? 'n/a' : v.toFixed(2))

function heatLines(m: Metrics): string[] {
  return m.heat.map((h) => {
    const truth = h.kind === 'human' ? `simulated person, ${h.dT.toFixed(1)} °C${h.visible < 1 ? `, ${Math.round(h.visible * 100)} % visible` : ''}` : `warm object, ${h.dT.toFixed(1)} °C`
    const what =
      h.finalState === 'confirmed'
        ? `confirmed as a person at ${f1(h.confirmRange)} m (t = ${f1(h.confirmT)} s)${h.kind !== 'human' ? ': FALSE POSITIVE' : ''}`
        : h.finalState === 'rejected'
          ? `rejected as not person-shaped (t = ${f1(h.rejectT)} s)${h.kind === 'human' ? ': MISSED PERSON' : ': correct rejection'}`
          : h.firstCandidateT !== null
            ? `flagged as a candidate from ${f1(h.firstCandidateRange)} m but never confirmed (peak confidence ${f2(h.maxConf)})`
            : `never detected (peak confidence ${f2(h.maxConf)})`
    return `${h.id} (${truth}): ${what}.`
  })
}

function searchLines(m: Metrics): string[] {
  return [
    `Planned path covered: ${m.coverage.toFixed(0)} % in ${m.duration.toFixed(0)} s; ${m.distance.toFixed(1)} m travelled at a mean ${m.meanSog.toFixed(2)} m/s over ground.`,
    m.p95Xte === null ? 'Track error not measured.' : `Track error: 95 % of the time within ${m.p95Xte.toFixed(2)} m of the planned lane (largest ${f2(m.maxXte)} m).`,
  ]
}

function linkLine(m: Metrics): string {
  return `WiFi: weakest signal ${m.minRssi.toFixed(0)} dBm; ${m.meanLoss.toFixed(1)} % of command packets lost; mean latency ${m.meanLatency ?? 'n/a'} ms (95th percentile ${m.p95Latency ?? 'n/a'} ms); longest gap between commands ${m.maxCommandGap.toFixed(2)} s; failsafe acted ${m.failsafeCount} time(s).`
}

function batteryLine(m: Metrics): string {
  return `Battery (model): ${m.socStart.toFixed(0)} % → ${m.socEnd.toFixed(1)} %; estimate from loaded voltage ended at ${m.socEstEnd.toFixed(1)} %; lowest pack voltage ${m.minVoltage.toFixed(2)} V, where full command gives ${m.minThrustAvailable.toFixed(0)} % of a full pack's thrust.`
}

function submergedLine(m: Metrics): string[] {
  return m.submergedPasses.length ? [`Passed over ${m.submergedPasses.join(', ')} with no warning: no working sensor can see under the surface.`] : []
}

const base: Omit<EnvironmentSpec, 'currentSpeed' | 'rssiNominal'> = {
  currentDirDeg: 270,
  depth: 0.8,
  ambient: 'day',
  dropouts: [],
  lidarAvailability: 0.97,
  lidarBurst: 0.5,
}

const startAtLaunch: InitialConditions = { soc: 90, x: LAUNCH.x, y: LAUNCH.y, headingDeg: 45, speed: 0, lightsOn: false }

const SEARCH_DEPS = ['thrusters', 'phone', 'heat-camera', 'lidar', 'sonar', 'tilt', 'gps', 'battery', 'water-test']

/* ------------------------------------------------------------------ */
/* the 15 experiments                                                   */
/* ------------------------------------------------------------------ */

export const EXPERIMENTS: ExperimentDef[] = [
  {
    id: 'DLX-SIM-01',
    n: 1,
    slug: 'baseline',
    name: 'Baseline operation',
    purpose: 'Reference run in calm water. Every other experiment is compared with it.',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55 },
    world: searchWorld([person('H1', 21, 16.5, 3.5)], [debris('D1', 'Floating debris', 27.5, 10.6, 0.35)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 260,
    dependsOn: SEARCH_DEPS,
    expected: [
      'Completes the three-lane search pattern and stops at its end.',
      'Stays within 1 m of the planned lanes 95 % of the time.',
      'Keeps the WiFi link with no failsafe event (−55 dBm).',
      'Confirms the simulated person (3.5 °C above the water).',
      'No contact with any obstacle; the slow-drifting debris is avoided.',
    ],
    criteria: [
      atLeast('coverage', 'Search path covered', '%', 95, 70, (m) => m.coverage, 0),
      atMost('xte', 'Track error, 95th percentile', 'm', 1, 2, (m) => m.p95Xte),
      noContact,
      atLeast('humans', 'People confirmed', '', 1, null, (m) => m.humansConfirmed, 0),
      atMost('failsafe', 'Failsafe events', '', 0, 1, (m) => m.failsafeCount, 0),
    ],
    limitations: ['The 0.05 m/s current and the street are invented for the test; no real flood was measured.'],
    recommendations: [
      'First water test in a pool or calm pond on a tether: drive a marked straight line and a square, filmed from above, to measure real track error.',
      'Time a 10 m run at 100 % on both thrusters to replace the 1.2 m/s top-speed estimate.',
    ],
    observe: (m) => [...searchLines(m), linkLine(m), batteryLine(m), ...heatLines(m), `Closest approach to the drifting debris: ${f2(m.minClearance.D1)} m.`, ...submergedLine(m)],
    conclude: (m, r) =>
      r === 'PASS'
        ? `Under these assumptions the controller model completes a calm-water search with ${f2(m.p95Xte)} m track error and confirms the person. This is the reference for the other 14 runs; it says nothing about the real boat until a water test measures speed and track error.`
        : `Even the baseline did not meet every criterion (${r}). Check the assumptions first: a baseline that fails means the model or the thresholds need work before the other runs mean anything.`,
  },

  {
    id: 'DLX-SIM-02',
    n: 2,
    slug: 'battery',
    name: 'Battery depletion',
    purpose: 'Start a search with a low battery and check the reserve brings the boat home before the cutoff.',
    initial: { ...startAtLaunch, soc: 20 },
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55 },
    world: searchWorld([person('H1', 21, 16.5, 3.5)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 300,
    dependsOn: ['battery', 'thrusters', 'phone', 'tilt', 'gps', 'water-test'],
    expected: [
      'Under load the pack voltage sags, so the charge estimated from voltage reads lower than the true charge.',
      'When the estimate stays at or under the 15 % reserve for 5 s, the controller abandons the search and returns to launch.',
      'The boat reaches launch before the low-voltage cutoff.',
      'A lower pack voltage gives less thrust for the same command, so the boat is slower.',
    ],
    criteria: [
      isTrue('safe-end', 'Back at launch (or path finished) before any cutoff', (m) => !m.cutoff && (m.returnedHome || m.missionComplete), 'FAIL'),
      isTrue('no-cutoff', 'No low-voltage cutoff', (m) => !m.cutoff, 'FAIL'),
      atLeast('reserve-left', 'Estimated charge at the end', '%', 5, 2, (m) => m.socEstEnd, 1),
      atLeast('coverage', 'Search path covered', '%', 90, null, (m) => m.coverage, 0, 'WARNING'),
    ],
    limitations: [
      'Run time has never been measured; the rate the charge falls is set entirely by the "run time at full throttle" assumption.',
      'The voltage curve is a generic lithium-polymer curve, not this pack.',
    ],
    recommendations: [
      'Measure run time on the bench: both thrusters in a water tank at a fixed command, from full charge to the cutoff, logging pack voltage every 10 s.',
      'Log voltage under load and at rest at the same charge to measure the sag; if it is large, estimate charge at rest or add a current sensor.',
      'Write down the ESCs’ low-voltage cutoff setting.',
    ],
    observe: (m) => [
      batteryLine(m),
      m.returnTriggered ? `Reserve reached at t = ${f1(m.returnT)} s: the search was abandoned and the boat headed home.` : 'The reserve was never reached.',
      m.returnedHome ? 'The boat was back at the launch point at the end of the run.' : m.cutoff ? 'The low-voltage cutoff stopped the thrusters before the boat was home.' : 'The boat was not back at launch at the end of the run.',
      ...searchLines(m),
    ],
    conclude: (m, r) =>
      r === 'FAIL'
        ? `With ${m.socStart.toFixed(0)} % to start, the model ran out before reaching home. A low-battery return rule only works if the estimate is honest and the reserve is large enough.`
        : `The reserve rule brought the modelled boat home with ${m.socEstEnd.toFixed(1)} % estimated charge, but it cut the search to ${m.coverage.toFixed(0)} %. Note the estimate under load read ${(m.socEnd - m.socEstEnd).toFixed(1)} points below the model's true charge: on a flat voltage curve a small sag looks like a big loss, so the real reserve must be set from measured data.`,
  },

  {
    id: 'DLX-SIM-03',
    n: 3,
    slug: 'imbalance',
    name: 'Thruster imbalance',
    purpose: 'Command 60 % left and 45 % right with no correction, then let the operator correct the same imbalance.',
    initial: { soc: 90, x: 6, y: 13, headingDeg: 0, speed: 0, lightsOn: false },
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55 },
    world: street({ parked: false }),
    mission: { kind: 'open-loop', waypoints: [{ x: 14, y: 13 }, { x: 38, y: 13 }], speed: 0.6, openLoop: { cmdL: 0.6, cmdR: 0.45, duration: 12, channelGainR: 0.75 } },
    duration: 90,
    dependsOn: ['thrusters', 'phone', 'gps', 'water-test'],
    expected: [
      'Thrust grows with command squared, so 60 % vs 45 % gives the left thruster about 1.8 times the right one’s thrust.',
      'With no correction the boat turns steadily to the right (clockwise) and cannot hold a straight line.',
      'With the same 60 : 45 imbalance on the right channel, an operator correcting by eye brings the boat back to the line and holds it with a steady steering trim.',
    ],
    criteria: [
      atMost('yaw', 'Open-loop heading drift rate', '°/s', 3, 10, (m) => (m.openLoop ? Math.abs(m.openLoop.yawRateDegS) : null), 1),
      atMost('cl-xte', 'Corrected track error, 95th percentile', 'm', 0.75, 1.5, (m) => m.closedLoopP95Xte),
    ],
    limitations: ['Thrust has never been measured, so how strongly the boat turns is set by the turn-rate assumption.', 'No heading sensor is in use (the compass came without pins; GPS is disconnected), so the robot cannot notice the drift itself.'],
    recommendations: [
      'Tie each thruster to a luggage scale in water and record its pull at 25, 50, 75 and 100 %, forward and reverse.',
      'Calibrate both ESCs to the same end points, then check equal commands give equal pull.',
      'Add a trim setting to the phone page, or a heading sensor so the program can hold a course.',
    ],
    observe: (m) => [
      m.openLoop
        ? `Open loop (0–12 s): turned ${m.openLoop.yawRateDegS < 0 ? 'right (clockwise)' : 'left (anticlockwise)'} at ${Math.abs(m.openLoop.yawRateDegS).toFixed(1)} °/s, a circle of about ${f1(m.openLoop.turnRadius)} m radius; heading changed ${Math.abs(m.openLoop.headingChange10s).toFixed(0)}° and the boat was ${Math.abs(m.openLoop.lateral10s).toFixed(1)} m off its starting line after 10 s.`
        : 'Open-loop phase not recorded.',
      m.trim === null ? 'Corrected phase too short to measure trim.' : `Corrected phase: the operator held a steady trim of ${m.trim.toFixed(1)} % toward the weak right side; track error 95th percentile ${f2(m.closedLoopP95Xte)} m.`,
    ],
    conclude: (m, r) =>
      `${r === 'FAIL' ? 'Unacceptable open-loop drift.' : 'Noticeable open-loop drift.'} A 15-point command difference turns the modelled boat at ${m.openLoop ? Math.abs(m.openLoop.yawRateDegS).toFixed(1) : '?'} °/s. An attentive operator can cancel it (trim ${f1(m.trim)} %), but only while watching constantly. The fix is calibration or a heading sensor, and the real number depends on thrust that has not been measured.`,
  },

  {
    id: 'DLX-SIM-04',
    n: 4,
    slug: 'weak-wifi',
    name: 'Weak Wi-Fi',
    purpose: 'Run the search with a −75 dBm signal and see what packet loss and latency do to control.',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.05, rssiNominal: -75 },
    world: searchWorld([person('H1', 21, 16.5, 3.5)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 280,
    dependsOn: ['phone', 'thrusters', 'heat-camera', 'gps', 'water-test'],
    expected: [
      'Packet loss rises to around 10 % at the reference distance (15 m), and higher at the far end of the area.',
      'Command latency rises above 100 ms, so corrections arrive late and track error grows.',
      'Short gaps are absorbed; the failsafe acts only if no command arrives for 1 s.',
    ],
    criteria: [
      atMost('failsafe', 'Failsafe events', '', 0, 2, (m) => m.failsafeCount, 0),
      atMost('latency', 'Mean command latency', 'ms', 100, 250, (m) => m.meanLatency, 0),
      atMost('xte', 'Track error, 95th percentile', 'm', 1, 2, (m) => m.p95Xte),
      atLeast('coverage', 'Search path covered', '%', 95, 70, (m) => m.coverage, 0),
    ],
    limitations: ['The loss and latency curves are generic shapes, not measurements of the robot’s controller or the phone.', 'Water, the hull and people standing near the phone all change a real signal; none of that is modelled.'],
    recommendations: [
      'On land, walk the powered robot away from the phone and log signal, ping time and lost packets every 5 m to replace the model curves.',
      'Repeat beside water and with the robot on the water: the signal over water differs.',
      'Try the antenna higher on the cabin.',
    ],
    observe: (m) => [linkLine(m), `Worst 2-second packet loss: ${m.maxLoss.toFixed(0)} %.`, ...searchLines(m), ...heatLines(m), ...submergedLine(m)],
    conclude: (m, r) =>
      r === 'PASS'
        ? `At −75 dBm the modelled link stayed usable: ${m.meanLatency} ms mean latency and no failsafe.`
        : `At −75 dBm the modelled link degrades with distance: ${m.meanLoss.toFixed(1)} % loss, ${m.meanLatency ?? '?'} ms mean latency${m.failsafeCount ? `, and ${m.failsafeCount} failsafe stop(s) at the far end` : ''}. Late commands make the boat wander (${f2(m.p95Xte)} m track error). The search area should be sized to the measured WiFi range, which is unknown.`,
  },

  {
    id: 'DLX-SIM-05',
    n: 5,
    slug: 'wifi-dropout',
    name: 'Wi-Fi dropout',
    purpose: 'Cut the link completely for 5 s mid-transit and check the failsafe stops the boat and it recovers.',
    initial: { soc: 90, x: 5, y: 13, headingDeg: 0, speed: 0.6, lightsOn: false },
    env: { ...base, currentSpeed: 0.1, rssiNominal: -58, dropouts: [{ start: 15, duration: 5 }] },
    world: street(),
    mission: { kind: 'transit', waypoints: [{ x: 39, y: 13 }], speed: 0.7 },
    duration: 90,
    dependsOn: ['phone', 'thrusters', 'water-test'],
    expected: [
      'During the 5 s interruption no command reaches the robot.',
      'After the 1.0 s link-loss timeout the proposed failsafe stops both thrusters.',
      'The boat coasts to a stop and drifts with the 0.1 m/s current.',
      'When commands arrive again the failsafe clears and the operator brings the boat back to the path.',
    ],
    criteria: [
      atMost('fs-delay', 'Failsafe acted after the link dropped', 's', 1.3, null, (m) => m.failsafeDelay),
      atMost('travel', 'Distance moved while the link was down', 'm', 3, 5, (m) => m.outageTravel),
      atMost('recovery', 'Time to the first command after the link returned', 's', 0.5, 1.5, (m) => m.recoveryTime),
      noContact,
      isTrue('complete', 'Transit finished', (m) => m.missionComplete, 'WARNING'),
    ],
    limitations: ['The failsafe here is a PROPOSED design. What the current program does on WiFi loss is not documented and has not been tested: the real thrusters might keep running.'],
    recommendations: [
      'On the bench with the props in a water tank: send a command, then switch the phone’s WiFi off, and time how long the thrusters keep running.',
      'If they keep running, add a link-loss timeout to the program and repeat the bench test.',
      'Only then repeat in a pool, with a tether line attached.',
    ],
    observe: (m) => [
      m.failsafeDelay === null ? 'The failsafe did not act during the interruption.' : `Failsafe acted ${m.failsafeDelay.toFixed(2)} s after the link dropped.`,
      m.outageTravel === null ? '' : `While the link was down the boat moved ${m.outageTravel.toFixed(2)} m (coasting, then drifting with the current).`,
      m.recoveryTime === null ? 'No command reached the robot after the interruption.' : `First command after the link returned: ${m.recoveryTime.toFixed(2)} s.`,
      linkLine(m),
      `Transit ${m.missionComplete ? 'finished' : 'not finished'} in ${f1(m.transitTime)} s (no-interruption estimate ${m.nominalTransitTime.toFixed(0)} s).`,
    ].filter(Boolean),
    conclude: (m, r) =>
      r === 'FAIL'
        ? 'The modelled failsafe did not keep the boat under control during the interruption. Check the timeout and policy assumptions.'
        : `With a 1 s timeout the modelled boat stopped within ${f2(m.failsafeDelay)} s and moved ${f2(m.outageTravel)} m before the link came back. This only shows that the proposed failsafe would work if it were in the program; it is not yet known whether the real program has one.`,
  },

  {
    id: 'DLX-SIM-06',
    n: 6,
    slug: 'thermal',
    name: 'Thermal detection',
    purpose: 'Three people 2, 3 and 4 °C warmer than the water: which ones does the modelled detector confirm?',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55 },
    world: searchWorld([person('H1', 14, 16.5, 4), person('H2', 24, 11.5, 3), person('H3', 16, 9.5, 2)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 260,
    dependsOn: ['heat-camera', 'thrusters', 'phone', 'water-test'],
    expected: [
      'The 4 °C and 3 °C people are confirmed once the camera is close enough to resolve their shape.',
      'The 2 °C person is near the modelled detection limit by day and may stay an unconfirmed candidate.',
      'Nothing that is not a person is confirmed.',
    ],
    criteria: [atLeast('humans', 'People confirmed (of 3)', '', 3, 2, (m) => m.humansConfirmed, 0), atMost('fp', 'False positives', '', 0, null, (m) => m.falsePositives, 0)],
    limitations: ['No detection program exists: the robot shows the heat picture to a person. This tests a model of a detector that could be written.', 'Field of view, pixel count and noise of the real camera are not in the build records.'],
    recommendations: [
      'Point the real heat camera at a person in a pool from 2, 4, 6 and 8 m, by day and by night, and save the pictures: they replace the contrast and noise model.',
      'Measure what the 2–4 °C difference really is: skin, wet hair and wet clothing all differ from the water.',
    ],
    observe: (m) => [...heatLines(m), ...searchLines(m)],
    conclude: (m) =>
      `The modelled detector confirmed ${m.humansConfirmed} of 3 people. ${heat(m, 'H3')?.finalState === 'confirmed' ? 'Even the 2 °C person was confirmed.' : 'The 2 °C person sits at the edge of what this model can confirm by day: with sun glint on the water its contrast is close to the noise.'} The real limit depends on the camera, which has only been seen showing a live picture.`,
  },

  {
    id: 'DLX-SIM-07',
    n: 7,
    slug: 'false-positive',
    name: 'Thermal false positive',
    purpose: 'A warm floating object as warm as a person: is it told apart from the real person?',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55 },
    world: searchWorld([person('H1', 14, 16.5, 3), warmObject('W1', 25, 14.6, 3.5, 'Warm floating object (sun-heated container)')]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 260,
    dependsOn: ['heat-camera', 'thrusters', 'phone', 'water-test'],
    expected: [
      'From far away the person and the warm object are both one-pixel blobs: both become unconfirmed candidates.',
      'Close up, the object’s long, low shape is not person-like, so it is rejected.',
      'Only the person is confirmed. The object is never reported as a person.',
    ],
    criteria: [
      atMost('fp', 'False positives (object confirmed as a person)', '', 0, null, (m) => m.falsePositives, 0),
      isTrue('rejected', 'Warm object correctly rejected', (m) => heat(m, 'W1')?.finalState === 'rejected', 'WARNING'),
      atLeast('humans', 'Person confirmed', '', 1, null, (m) => m.humansConfirmed, 0, 'WARNING'),
    ],
    limitations: ['Shape is the only cue modelled. A real detector could also use temperature pattern and movement; a real false positive (an animal, another warm body) may be harder.'],
    recommendations: [
      'Record heat pictures of warm floating things (a bin in the sun, a bottle of warm water, a pet) next to a person, to build a real test set.',
      'Measure at what distance the real picture shows a shape rather than a blob.',
    ],
    observe: (m) => [...heatLines(m), `False positives: ${m.falsePositives}; correct rejections: ${m.correctRejections}.`],
    conclude: (m, r) =>
      m.falsePositives
        ? 'The modelled detector reported the warm object as a person. Shape alone was not enough under these assumptions.'
        : r === 'PASS'
          ? `The object was flagged as a candidate first, then rejected once its shape was resolved; only the person was confirmed. The lesson is that a candidate is not a person: it needs a closer look, which takes time and needs the boat to approach.`
          : 'No false positive, but the object was never clearly rejected: it stayed an open candidate, which a person on the phone would have to check.',
  },

  {
    id: 'DLX-SIM-08',
    n: 8,
    slug: 'obscured',
    name: 'Partially obscured heat signature',
    purpose: 'A person 65 % hidden by debris, beside a fully visible person with the same contrast.',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55 },
    world: searchWorld([person('H1', 20, 17, 3, 0.35, 'Simulated person, 65 % hidden by debris'), person('H2', 20, 12, 3, 1, 'Simulated person, fully visible (control)')]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 260,
    dependsOn: ['heat-camera', 'thrusters', 'phone', 'water-test'],
    expected: [
      'The hidden part shrinks the visible heat signature and lowers its apparent contrast (mixed pixels at the edge).',
      'The fully visible control person (same 3 °C) is confirmed.',
      'The partly hidden person is detected later, at a shorter range, or stays an unconfirmed candidate.',
    ],
    criteria: [
      {
        ...atLeast('h1', 'Hidden person (H1) outcome', '', 2, 1, (m) => {
          const s = heatState(m, 'H1')
          return s === 'confirmed' ? 2 : s === 'candidate' ? 1 : 0
        }),
        format: (v) => (v === 2 ? 'confirmed' : v === 1 ? 'candidate only' : 'missed'),
        threshold: 'PASS confirmed; WARNING candidate only; FAIL missed',
      },
      isTrue('control', 'Control person (H2) confirmed', (m) => heat(m, 'H2')?.finalState === 'confirmed', 'WARNING'),
    ],
    limitations: ['How debris hides a person is reduced to one number (65 % hidden); real cover is uneven and may be warmer or colder than the water.'],
    recommendations: ['Repeat the heat-camera range test with a person partly behind a board or branches.', 'Show unconfirmed candidates on the phone page, not only confirmed people, so the operator can look.'],
    observe: (m) => [...heatLines(m)],
    conclude: (m) => {
      const h1 = heat(m, 'H1')
      const h2 = heat(m, 'H2')
      return `The visible person was ${h2?.finalState === 'confirmed' ? `confirmed at ${f1(h2.confirmRange)} m` : 'not confirmed'}; the hidden one ${h1?.finalState === 'confirmed' ? `was confirmed only at ${f1(h1.confirmRange)} m` : h1?.firstCandidateT !== null ? `peaked at ${f2(h1?.maxConf)} confidence and stayed a candidate` : 'was missed'}. A person under debris is the case where a heat-only search is weakest; the operator must treat candidates as possible people.`
    },
  },

  {
    id: 'DLX-SIM-09',
    n: 9,
    slug: 'debris',
    name: 'Floating debris ahead',
    purpose: 'Debris 3 m ahead of the moving boat: does the LiDAR see it in time, and does the boat get round it?',
    initial: { soc: 90, x: 6, y: 13, headingDeg: 0, speed: 0.6, lightsOn: false },
    env: { ...base, currentSpeed: 0.08, rssiNominal: -55 },
    world: street({ obstacles: [debris('D1', 'Floating debris, 3 m ahead', 6 + 0.47 + 3 + 0.4, 13, 0.4)] }),
    mission: { kind: 'transit', waypoints: [{ x: 38, y: 13 }], speed: 0.7 },
    duration: 90,
    dependsOn: ['lidar', 'thrusters', 'phone', 'sonar', 'water-test'],
    expected: [
      'The LiDAR sees the debris on its first scan (it is well inside the modelled 8 m range).',
      'The controller slows and steers around it, keeping at least 0.3 m clear.',
      'It returns to the path and finishes the transit.',
    ],
    criteria: [
      noContact,
      atLeast('clearance', 'Closest approach to the debris', 'm', 0.3, 0.1, (m) => m.minClearance.D1 ?? null),
      atMost('detect', 'First LiDAR echo from the debris', 's', 0.3, 1, (m) => m.firstEchoT.D1 ?? null),
      isTrue('complete', 'Transit finished', (m) => m.missionComplete, 'WARNING'),
    ],
    limitations: ['LiDAR sees only above the water: debris floating just under the surface would not be seen, and sonar is not operational.', 'The LiDAR has not been tested: its range and how it sees wet, dark debris are assumptions.'],
    recommendations: ['Bench test the LiDAR: log readings at a wall and at a floating board from 0.5 to 8 m.', 'In water, tow a floating board across the boat’s path and record what the LiDAR returns, including missing readings over the water.'],
    observe: (m) => [
      m.firstEchoT.D1 === undefined ? 'The LiDAR never returned an echo from the debris.' : `First echo from the debris at t = ${m.firstEchoT.D1.toFixed(2)} s.`,
      `Closest approach: ${f2(m.minClearance.D1)} m; contacts: ${m.contacts}.`,
      `Transit ${m.missionComplete ? 'finished' : 'not finished'} in ${f1(m.transitTime)} s (estimate without the debris ${m.nominalTransitTime.toFixed(0)} s). LiDAR valid readings: ${m.lidarAvailability.toFixed(0)} %.`,
    ],
    conclude: (m, r) =>
      r === 'FAIL'
        ? `The modelled boat did not clear the debris (${f2(m.minClearance.D1)} m). At this speed, 3 m is too short for the assumed turn rate and LiDAR.`
        : `The model saw the debris immediately and passed it ${f2(m.minClearance.D1)} m clear. That depends on a LiDAR that has not been tested and a turn rate that has not been measured; debris under the surface would not have been seen at all.`,
  },

  {
    id: 'DLX-SIM-10',
    n: 10,
    slug: 'lidar-uncertainty',
    name: 'LiDAR uncertainty',
    purpose: 'Transit past three debris items while about 40 % of LiDAR readings go missing in bursts.',
    initial: { soc: 90, x: 5, y: 13, headingDeg: 0, speed: 0, lightsOn: false },
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55, lidarAvailability: 0.6, lidarBurst: 0.8 },
    world: street({ obstacles: [debris('D1', 'Floating debris', 14, 13.3, 0.4), debris('D2', 'Floating debris', 22, 12.5, 0.35), debris('D3', 'Floating debris', 30, 13.4, 0.45)] }),
    mission: { kind: 'transit', waypoints: [{ x: 39, y: 13 }], speed: 0.7 },
    duration: 150,
    dependsOn: ['lidar', 'thrusters', 'phone', 'water-test'],
    expected: [
      'About 40 % of readings come back missing, in bursts of about 0.8 s.',
      'Missing readings are logged as UNAVAILABLE: never as a distance, never as clear water.',
      'When too much of the view ahead is missing, the controller slows to a crawl.',
      'No contact with the three debris items.',
    ],
    criteria: [
      atMost('misuse', 'Missing readings used as measurements', '', 0, null, (m) => m.lidarMisused, 0),
      noContact,
      atLeast('clearance', 'Closest approach to debris', 'm', 0.3, 0.1, (m) => Math.min(m.minClearance.D1 ?? 99, m.minClearance.D2 ?? 99, m.minClearance.D3 ?? 99)),
      atMost('slowdown', 'Transit time against the full-data estimate', '×', 1.5, 2.5, (m) => (m.transitTime === null ? null : m.transitTime / m.nominalTransitTime), 2),
    ],
    limitations: ['Why real readings go missing over water (spray, a mirror-like surface, sunlight) is not modelled; only how often and in what bursts.'],
    recommendations: ['Measure the real LiDAR’s missing-reading rate over open water, wet surfaces, and in rain or spray.', 'Make the program report a missing reading as missing, not as 0 m or as maximum range, before LiDAR is used for any decision.'],
    observe: (m) => [
      `LiDAR: ${m.lidarReadings} beam readings, ${m.lidarUnavailable} unavailable (${(100 - m.lidarAvailability).toFixed(0)} %). Unavailable readings used as measurements: ${m.lidarMisused}.`,
      `The controller drove slowly because the view ahead was unknown for ${m.unknownSlowTime.toFixed(1)} s.`,
      `Closest approach to debris: D1 ${f2(m.minClearance.D1)} m, D2 ${f2(m.minClearance.D2)} m, D3 ${f2(m.minClearance.D3)} m; contacts ${m.contacts}.`,
      `Transit ${m.missionComplete ? 'finished' : 'not finished'} in ${f1(m.transitTime)} s (estimate with full data ${m.nominalTransitTime.toFixed(0)} s).`,
    ],
    conclude: (m) =>
      `Treating missing data as unknown kept the modelled boat clear of the debris (${m.contacts} contacts), at the cost of time: ${m.unknownSlowTime.toFixed(0)} s at crawl speed. If missing readings had been read as clear water, the boat would have driven at full speed into areas it could not see.`,
  },

  {
    id: 'DLX-SIM-11',
    n: 11,
    slug: 'strong-current',
    name: 'Strong water current',
    purpose: 'Search with a 0.5 m/s current across the lanes.',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.5, rssiNominal: -55 },
    world: searchWorld([person('H1', 21, 16.5, 3.5)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 300,
    dependsOn: ['drives', 'thrusters', 'phone', 'tilt', 'battery', 'water-test'],
    expected: [
      'The 0.5 m/s current pushes the boat south across every lane.',
      'To hold a lane the controller points partly upstream (crabbing), which needs more throttle.',
      'Energy per metre rises; turns at the lane ends are swept downstream.',
      'No tip-over warning is possible: there is no tilt sensor.',
    ],
    criteria: [
      atMost('xte', 'Track error, 95th percentile', 'm', 1, 2.5, (m) => m.p95Xte),
      atLeast('coverage', 'Search path covered', '%', 95, 70, (m) => m.coverage, 0),
      noContact,
      atMost('saturated', 'Time with a thruster at ≥ 95 % command', '%', 5, 25, (m) => m.saturatedShare, 1),
    ],
    limitations: [
      'The status file says the boat cannot work against a fast river current, and the current it can hold against is untested.',
      'Waves and roll are not modelled, and there is no tilt sensor to notice a capsize.',
      'The current is uniform here; in real streets it speeds up between buildings.',
    ],
    recommendations: [
      'Find the real current limit on a tether: in a stream or a pool with a pump, measure the current (time a float over 5 m) the boat can hold against at 100 %.',
      'Keep a tether on for every early water test.',
    ],
    observe: (m) => [...searchLines(m), `Current carried the boat ${m.driftTotal.toFixed(1)} m in total (the controller worked against it). Highest command ${m.maxThrottle.toFixed(0)} %; ${m.saturatedShare.toFixed(0)} % of the time at ≥ 95 %.`, batteryLine(m), ...heatLines(m), ...submergedLine(m)],
    conclude: (m, r) =>
      `${r === 'FAIL' ? 'The modelled boat could not hold its lanes' : 'The modelled boat held its lanes by crabbing'} in a 0.5 m/s cross-current (${f2(m.p95Xte)} m track error, ${m.energyUsed.toFixed(1)} % charge used). The answer rests on the unmeasured 1.2 m/s top speed: at a lower real top speed the same current could exceed what the boat can hold.`,
  },

  {
    id: 'DLX-SIM-12',
    n: 12,
    slug: 'narrow-passage',
    name: 'Narrow passage',
    purpose: 'Drive through a 1.5 m gap between two blocked areas, with a light cross-current.',
    initial: { soc: 90, x: 5, y: 13, headingDeg: 0, speed: 0, lightsOn: false },
    env: { ...base, currentSpeed: 0.1, rssiNominal: -55 },
    world: street({
      parked: false,
      obstacles: [
        { id: 'P1', label: 'Wrecked vehicles, south side of gap', kind: 'barrier', drifts: false, shape: { type: 'rect', x: 20, y: 3.5, w: 4.5, h: 8.75 } },
        { id: 'P2', label: 'Wrecked vehicles, north side of gap', kind: 'barrier', drifts: false, shape: { type: 'rect', x: 20, y: 13.75, w: 4.5, h: 8.75 } },
      ],
    }),
    mission: { kind: 'transit', waypoints: [{ x: 16, y: 13 }, { x: 30, y: 13 }, { x: 38, y: 13 }], speed: 0.5 },
    duration: 140,
    dependsOn: ['lidar', 'thrusters', 'phone', 'water-test'],
    expected: ['The controller lines up with the gap before entering.', 'Inside, the LiDAR sees both sides; the controller slows and keeps near the middle.', 'With the assumed 0.45 m width, each side keeps at least 0.25 m clear.'],
    criteria: [noContact, atLeast('clearance', 'Closest approach to either side', 'm', 0.25, 0.1, (m) => Math.min(m.minClearance.P1 ?? 99, m.minClearance.P2 ?? 99)), isTrue('complete', 'Passage and transit finished', (m) => m.missionComplete, 'WARNING')],
    limitations: ['The boat’s outer width is not in the build records. 0.45 m is an assumption, and this whole result depends on it.'],
    recommendations: ['Measure the outer width, hull to hull.', 'Make a 1.5 m gate from two floating lines in a pool and drive through it 10 times, counting touches.'],
    observe: (m) => [
      `Closest approach: south side ${f2(m.minClearance.P1)} m, north side ${f2(m.minClearance.P2)} m; contacts ${m.contacts}.`,
      `Transit ${m.missionComplete ? 'finished' : 'not finished'} in ${f1(m.transitTime)} s. Track error 95th percentile ${f2(m.p95Xte)} m.`,
    ],
    conclude: (m, r) =>
      `${r === 'PASS' ? 'The modelled boat got through' : r === 'WARNING' ? 'The modelled boat got through with little margin' : 'The modelled boat did not get through cleanly'}: ${f2(Math.min(m.minClearance.P1 ?? 99, m.minClearance.P2 ?? 99))} m at the tightest point. With an assumed 0.45 m width there is only 0.525 m each side at best, so operator judgement error and current matter. Measure the real width first.`,
  },

  {
    id: 'DLX-SIM-13',
    n: 13,
    slug: 'night',
    name: 'Night search',
    purpose: 'Search in darkness with the searchlights and light strips on.',
    initial: { ...startAtLaunch, lightsOn: true },
    env: { ...base, currentSpeed: 0.05, rssiNominal: -55, ambient: 'night' },
    world: searchWorld([person('H1', 14, 16.5, 3), person('H2', 24, 9.5, 2)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 280,
    dependsOn: ['heat-camera', 'lights', 'camera', 'thrusters', 'phone', 'water-test'],
    expected: [
      'The heat camera does not need light; with no sun glint on the water the 2 °C person stands out better than by day.',
      'The operator sees the boat only by its own lights, so steering is less precise and track error grows.',
      'The searchlights and light strips add to the power draw.',
      'There is no normal camera, so nobody can confirm a heat detection by eye from the phone.',
    ],
    criteria: [
      atLeast('humans', 'People confirmed (of 2)', '', 2, 1, (m) => m.humansConfirmed, 0),
      atMost('xte', 'Track error, 95th percentile', 'm', 1, 2, (m) => m.p95Xte),
      isTrue('visual', 'Visual confirmation available on the phone', () => false, 'WARNING', 'PASS if a normal camera is fitted'),
    ],
    limitations: ['Operator night vision is one number (position judgement error). The normal camera has not been started.'],
    recommendations: ['Run the heat-camera range test at night as well as by day.', 'Check from how far the operator can judge the boat’s position by its lights alone.'],
    observe: (m) => [...heatLines(m), ...searchLines(m), `Lights used ${m.lightsEnergyShare.toFixed(1)} % of the energy. Operator judgement error assumed ${m.operatorNoise.toFixed(2)} m at night.`, batteryLine(m)],
    conclude: (m) =>
      `At night the modelled detector confirmed ${m.humansConfirmed} of 2 people${heat(m, 'H2')?.finalState === 'confirmed' ? ', including the 2 °C person that is marginal by day' : ''}. The weak point is the operator: track error was ${f2(m.p95Xte)} m, and with no normal camera a heat detection cannot be checked by eye.`,
  },

  {
    id: 'DLX-SIM-14',
    n: 14,
    slug: 'pod',
    name: 'Rescue pod release',
    purpose: 'Approach a person, hold station upstream, request a Pod release, then withdraw.',
    initial: startAtLaunch,
    env: { ...base, currentSpeed: 0.1, rssiNominal: -55 },
    world: street({ heat: [person('H1', 24, 10, 3.5)] }),
    mission: { kind: 'pod-release', waypoints: [{ x: 13, y: 11 }, { x: 20, y: 11 }, { x: 24, y: 11.6 }], speed: 0.45, pod: { holdPoint: { x: 24, y: 11.6 }, targetId: 'H1' } },
    duration: 160,
    dependsOn: ['pod-drop', 'pod-glow', 'heat-camera', 'thrusters', 'phone', 'water-test'],
    capAtWarning: 'The Pod’s release servo is not built. The release in this run is a placeholder, so the result can be no better than WARNING.',
    expected: [
      'The heat detector confirms the person during the approach.',
      'The boat holds station 1.6 m upstream of the person, facing into the current.',
      'Release is requested only when the person is confirmed, the boat is within 0.8 m of the hold point, its speed is ≤ 0.15 m/s for 2 s, and the link is up.',
      'The Pod (simulated) drifts down to the person; the boat then withdraws 3 m so the person grabs the Pod, not the boat.',
    ],
    criteria: [
      isTrue('confirmed', 'Person confirmed before the release request', (m) => m.pod?.confirmedBefore ?? false, 'FAIL'),
      isTrue('requested', 'Release conditions met and release requested', (m) => m.pod?.requested ?? false, 'FAIL'),
      atMost('pod-dist', 'Pod’s closest approach to the person', 'm', 0.6, 1.5, (m) => m.pod?.minDist ?? null),
      atLeast('withdraw', 'Boat’s distance from the person at the end', 'm', 2.5, 1.5, (m) => m.pod?.withdrawDist ?? null),
    ],
    limitations: ['SIMULATED AND UNVERIFIED: the release servo is not built, so nothing about the real release (time, reliability, where the Pod lands) is known.', 'The Pod glow has not been seen working.', 'The Pod drifts exactly with the current; wind and the person’s movement are not modelled.'],
    recommendations: [
      'Build the release and bench-test it: 20 releases in a row with the Pod in place, counting failures and timing each one.',
      'In a pool, check whether the Pod drifts to a floating target from 1.6 m upstream.',
      'Test the Pod glow in water.',
    ],
    observe: (m) => [
      ...heatLines(m),
      m.pod?.requested ? `Release requested at t = ${f1(m.pod.requestT)} s; Pod released (SIMULATED) after the placeholder actuation time.` : 'Release never requested.',
      m.pod?.minDist === null || m.pod?.minDist === undefined ? 'Pod never released.' : `Pod drifted to within ${m.pod.minDist.toFixed(2)} m of the person.`,
      m.pod?.withdrawDist === null || m.pod?.withdrawDist === undefined ? '' : `Boat ended ${m.pod.withdrawDist.toFixed(2)} m from the person after withdrawing.`,
    ].filter(Boolean),
    conclude: (m) =>
      m.pod?.requested
        ? `The release logic worked in the model: it waited for a confirmed person and a steady boat, and the simulated Pod drifted to ${f2(m.pod.minDist)} m of the person. The release itself is a placeholder because the servo is not built, so this is a check of the sequence, not of the Pod.`
        : 'The boat never met all the release conditions. The sequence needs a confirmed person and a steady hold; check the hold-station behaviour and the current.',
  },

  {
    id: 'DLX-SIM-15',
    n: 15,
    slug: 'combined',
    name: 'Combined stress',
    purpose: 'Low battery, weak Wi-Fi, a 0.3 m/s current and floating debris, all at once.',
    initial: { ...startAtLaunch, soc: 24 },
    env: { ...base, currentSpeed: 0.3, rssiNominal: -75, lidarAvailability: 0.9, lidarBurst: 0.6 },
    world: searchWorld([person('H1', 22, 14.5, 3)], [debris('D1', 'Floating debris', 18, 18.6, 0.4), debris('D2', 'Floating debris', 27, 13.4, 0.35), debris('D3', 'Floating debris', 12, 8.6, 0.45)]),
    mission: { kind: 'search', waypoints: SEARCH_LANES, speed: 0.7 },
    duration: 320,
    dependsOn: ['battery', 'phone', 'thrusters', 'lidar', 'heat-camera', 'sonar', 'tilt', 'drives', 'water-test'],
    expected: [
      'Several problems at once: the reserve sends the boat home early, against a cross-current, over a weak link.',
      'The boat avoids the drifting debris.',
      'It reaches launch before the cutoff; the search is likely incomplete.',
    ],
    criteria: [
      noContact,
      isTrue('safe-end', 'Safe end: back at launch or path finished, no cutoff', (m) => !m.cutoff && (m.returnedHome || m.missionComplete), 'FAIL'),
      atMost('fs-time', 'Time with the failsafe active', 's', 2, 6, (m) => m.failsafeTime, 1),
      atLeast('humans', 'Person confirmed', '', 1, null, (m) => m.humansConfirmed, 0, 'WARNING'),
      atLeast('coverage', 'Search path covered', '%', 90, null, (m) => m.coverage, 0, 'WARNING'),
    ],
    limitations: ['Stresses are combined here only in the model. Each has to be tested alone in the real world first.'],
    recommendations: ['Do not combine stresses in a physical test until each one has passed alone, on a tether.', 'Write a pre-launch checklist: charge, signal at the far end of the area, current speed.'],
    observe: (m) => [batteryLine(m), m.returnTriggered ? `Reserve reached at t = ${f1(m.returnT)} s; ${m.returnedHome ? 'back at launch by the end' : 'not back at launch by the end'}.` : 'Reserve not reached.', linkLine(m), ...searchLines(m), `Debris: closest D1 ${f2(m.minClearance.D1)} m, D2 ${f2(m.minClearance.D2)} m, D3 ${f2(m.minClearance.D3)} m; contacts ${m.contacts}.`, ...heatLines(m), ...submergedLine(m)],
    conclude: (m, r) =>
      `${r === 'FAIL' ? 'The model shows the combination is not safe' : 'The model got home, but with little margin'}: ${m.coverage.toFixed(0)} % of the search done, ${m.failsafeTime.toFixed(1)} s with the failsafe active, ${m.contacts} contact(s). Combined stresses compound: weak WiFi slows corrections just when the current and low battery leave the least room for error.`,
  },
]

function heatState(m: Metrics, id: string): 'confirmed' | 'candidate' | 'missed' {
  const h = heat(m, id)
  if (!h) return 'missed'
  if (h.finalState === 'confirmed') return 'confirmed'
  return h.firstCandidateT !== null ? 'candidate' : 'missed'
}

export const EXPERIMENT_BY_ID: Record<string, ExperimentDef> = Object.fromEntries(EXPERIMENTS.map((e) => [e.id, e]))
