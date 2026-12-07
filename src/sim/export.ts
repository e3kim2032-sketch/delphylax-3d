import { ASSUMPTIONS, type Assumptions } from './assumptions'
import { INTEGRITY_LABEL } from './hardware'
import type { Report } from './report'
import type { RunResult } from './types'

/**
 * CSV and JSON exports. Every file carries the integrity label: in JSON as the first
 * field, in CSV as the first column of every row, so a copied row cannot lose it.
 */

export function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

export function toCsv(header: string[], rows: unknown[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n'
}

const join = (xs: string[]) => xs.join(' | ')

const SUMMARY_HEADER = [
  'integrity_label',
  'test_id',
  'test_name',
  'result',
  'result_note',
  'run_id',
  'seed',
  'assumptions_hash',
  'modified_from_spec',
  'generated_at',
  'criteria',
  'expected_behaviour',
  'observed_behaviour',
  'conclusion',
  'limitations',
  'recommendations_for_physical_testing',
  'sensor_inputs',
  ...['Duration', 'Distance over ground', 'Charge (model)', 'Lowest pack voltage', 'Packet loss', 'Mean / 95th pct latency', 'Failsafe events / time', 'LiDAR valid readings', 'Track error, 95th pct', 'Displacement by current', 'Contacts', 'People confirmed', 'False positives', 'Search path covered'].map((s) => `telemetry: ${s}`),
]

/** one row per report */
export function reportsToCsv(reports: Report[]): string {
  const rows = reports.map((r) => {
    const tel = (label: string) => r.telemetrySummary.find((x) => x.label === label)?.value ?? ''
    return [
      r.integrityLabel,
      r.experiment.id,
      r.experiment.name,
      r.result,
      r.resultNote ?? '',
      r.run.runId,
      r.run.seed,
      r.run.assumptionsHash,
      r.run.modifiedFromSpec ? 'yes' : 'no',
      r.generatedAt,
      join(r.criteria.map((c) => `${c.label}: ${c.value} → ${c.result} (${c.threshold})`)),
      join(r.expected),
      join(r.observed),
      r.conclusion,
      join(r.limitations),
      join(r.recommendations),
      join(r.configuration.sensorInputs.map((s) => `${s.sensor}: ${s.input}`)),
      ...SUMMARY_HEADER.slice(17).map((h) => tel(h.replace('telemetry: ', ''))),
    ]
  })
  return toCsv(SUMMARY_HEADER, rows)
}

/**
 * `a` is the assumption set the reports were made with. Pass null when that set is not at
 * hand (a saved report from an older set): the file then says so instead of listing values.
 */
export function reportsToJson(reports: Report[], a: Assumptions | null): string {
  return JSON.stringify(
    {
      integrityLabel: INTEGRITY_LABEL,
      notice: 'Every value in this file comes from a synthetic simulation. None of it is a measurement of the real Delphylax robot, which has not been tested in water.',
      generator: 'Delphylax Engineering Test Simulator',
      exportedAt: new Date().toISOString(),
      summary: {
        experiments: reports.length,
        pass: reports.filter((r) => r.result === 'PASS').length,
        warning: reports.filter((r) => r.result === 'WARNING').length,
        fail: reports.filter((r) => r.result === 'FAIL').length,
      },
      assumptions: a
        ? ASSUMPTIONS.map((d) => ({ key: d.key, label: d.label, value: a[d.key as keyof Assumptions], default: d.default, unit: d.unit, basis: d.basis, verified: false, source: d.source }))
        : 'Not included: these reports were made with an assumption set that is no longer loaded. Each report gives its fingerprint (run.assumptionsHash) and the values it changed (configuration.changedAssumptions).',
      reports,
    },
    null,
    2,
  )
}

/** the full 4 Hz telemetry of one run */
export function telemetryToCsv(run: RunResult): string {
  const header = [
    'integrity_label',
    'test_id',
    'seed',
    't_s',
    'x_m',
    'y_m',
    'heading_deg',
    'speed_through_water_mps',
    'speed_over_ground_mps',
    'cmd_left_sent_pct',
    'cmd_right_sent_pct',
    'cmd_left_applied_pct',
    'cmd_right_applied_pct',
    'pack_voltage_v',
    'charge_estimated_pct',
    'charge_model_pct',
    'wifi_rssi_dbm',
    'packet_loss_2s_pct',
    'latency_ms',
    'link_state',
    'failsafe',
    'heat_confidence',
    'heat_readout',
    'lidar_valid_share',
    'lidar_nearest_echo_m',
    'lidar_beams',
    'current_mps',
    'displacement_by_current_m',
    'displacement_from_start_m',
    'track_error_m',
    'mode',
    'tilt_sensor',
    'sonar',
  ]
  const rows = run.samples.map((s) => [
    INTEGRITY_LABEL,
    run.experimentId,
    run.seed,
    s.t,
    s.x,
    s.y,
    ((s.psi * 180) / Math.PI).toFixed(1),
    s.u,
    s.sog,
    s.opL,
    s.opR,
    s.cmdL,
    s.cmdR,
    s.vPack,
    s.socEst,
    s.soc,
    s.rssi,
    s.loss,
    s.latency ?? 'no packet delivered',
    s.link,
    s.failsafe ? 'yes' : 'no',
    s.heatConf,
    s.heatLabel,
    s.lidarAvail,
    s.lidarMin ?? 'no valid echo',
    s.beams.map((b) => (b.status === 'echo' ? (b.range as number).toFixed(2) : b.status === 'no-echo' ? 'clear' : 'UNAVAILABLE')).join(' '),
    s.currentSpeed,
    s.drift,
    s.disp,
    s.xte ?? '',
    s.mode,
    'ABSENT',
    'NON-OPERATIONAL',
  ])
  return toCsv(header, rows)
}
