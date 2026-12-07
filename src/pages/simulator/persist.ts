import { INTEGRITY_LABEL, sanitizeAssumptions, type Assumptions, type Report } from '../../sim'

/**
 * What the simulator keeps in this browser between visits: the assumption set, the seed
 * and the report history. Storage can be full, blocked or wiped, so every read falls back
 * to the defaults and every write is allowed to fail quietly.
 */

const KEY = { assumptions: 'dlx-sim:v1:assumptions', seed: 'dlx-sim:v1:seed', history: 'dlx-sim:v1:history' }

export const DEFAULT_SEED = 20261207
export const HISTORY_LIMIT = 60

function read(key: string): unknown {
  try {
    const s = localStorage.getItem(key)
    return s ? JSON.parse(s) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const loadAssumptions = (): Assumptions => sanitizeAssumptions(read(KEY.assumptions) as Record<string, unknown> | null)
export const saveAssumptions = (a: Assumptions): boolean => write(KEY.assumptions, a)

export function loadSeed(): number {
  const v = read(KEY.seed)
  return typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 0xffffffff ? v : DEFAULT_SEED
}
export const saveSeed = (seed: number): boolean => write(KEY.seed, seed)

const isReport = (r: unknown): r is Report => {
  const x = r as Partial<Report> | null
  return !!x && x.integrityLabel === INTEGRITY_LABEL && typeof x.run?.runId === 'string' && typeof x.experiment?.id === 'string' && typeof x.result === 'string'
}

export function loadHistory(): Report[] {
  const v = read(KEY.history)
  return Array.isArray(v) ? v.filter(isReport).slice(0, HISTORY_LIMIT) : []
}

/** saves as many of the newest reports as fit */
export function saveHistory(list: Report[]): void {
  for (let n = list.length; n >= 0; n = n > 10 ? Math.floor(n / 2) : n - 1) if (write(KEY.history, list.slice(0, n))) return
}
