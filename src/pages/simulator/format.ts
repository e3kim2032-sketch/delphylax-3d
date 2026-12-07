import { SAMPLE_DT, type LinkState, type Mode, type ResultClass, type RunResult, type Sample } from '../../sim'

/** fixed decimals, or a dash for a missing value; a value that rounds to zero never shows as "-0" */
export const fmt = (v: number | null | undefined, digits = 1): string => (v === null || v === undefined || !Number.isFinite(v) ? '—' : (Number(v.toFixed(digits)) || 0).toFixed(digits))

export const signed = (v: number, digits = 0): string => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(digits)}`

export const MODE_LABEL: Record<Mode, string> = {
  idle: 'Idle',
  follow: 'Following path',
  'open-loop': 'Open-loop test',
  hold: 'Holding station',
  withdraw: 'Withdrawing',
  return: 'Returning: low charge',
  complete: 'Mission complete',
  cutoff: 'Low-voltage cutoff',
  aborted: 'Aborted',
}

export const LINK_LABEL: Record<LinkState, string> = { ok: 'Link good', degraded: 'Link degraded', lost: 'Link lost' }

export const resultTone = (r: ResultClass): 'pass' | 'warn' | 'fail' => (r === 'PASS' ? 'pass' : r === 'WARNING' ? 'warn' : 'fail')

/** direction the water flows toward, as a compass-style word (0° = east, 90° = north) */
export function flowWord(deg: number): string {
  const names = ['east', 'north-east', 'north', 'north-west', 'west', 'south-west', 'south', 'south-east']
  return names[Math.round((((deg % 360) + 360) % 360) / 45) % 8]
}

export const runEnd = (run: RunResult): number => run.samples[run.samples.length - 1]?.t ?? 0

/** the recorded sample at or just before time t */
export function sampleAt(run: RunResult, t: number): Sample {
  const i = Math.max(0, Math.min(run.samples.length - 1, Number.isFinite(t) ? Math.floor(t / SAMPLE_DT + 1e-6) : 0))
  return run.samples[i]
}

export const clockTime = (iso: string): string => {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
}
