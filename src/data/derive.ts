import { CLAIMS, PROOF_BOARD, PART_STATUS_ORDER, type Claim, type PartStatus, type PriceKind } from './status'
import { FAILURES, type Failure } from './failures'
import { VERSIONS, DIAL_START, type Version } from './versions'
import { MATERIALS, PRINTED, PLANNING_ESTIMATE, LEARNED_IDS } from './materials'
import { JOURNEY } from './journey'
import { MONEY } from './money'
import { SITE } from './site'
import { t } from './text'

/**
 * Everything the pages show that is counted or added up is computed here, once, from
 * the data files. No page types a total, a count or a date label by hand.
 */

/* ------------------------------------------------------------------ */
/* Dates                                                                */
/* ------------------------------------------------------------------ */
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** '2026-11-30' → 'Nov 30, 2026' */
export function fmtDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}, ${y}`
}
/** '2026-11-30' → 'Nov 30' */
export function fmtDay(iso: string): string {
  const [, m, d] = iso.split('-').map(Number)
  return `${MONTHS[m - 1]} ${d}`
}
/** whole days from a to b (ISO dates) */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000)
}
/** the ISO date n days after a */
export function addDays(a: string, n: number): string {
  return new Date(Date.parse(`${a}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10)
}
export const AS_OF = SITE.asOf
export const AS_OF_LABEL = fmtDate(SITE.asOf)

/** 535510 → '535,510' */
export const won = (n: number): string => n.toLocaleString('en-US')

/* ------------------------------------------------------------------ */
/* Claims and the proof board                                           */
/* ------------------------------------------------------------------ */
const claimById = new Map(CLAIMS.map((c) => [c.id, c]))
export function claim(id: string): Claim {
  const c = claimById.get(id)
  if (!c) throw new Error(`status.ts has no claim "${id}"`)
  return c
}
export const proofBoard = (): Claim[] => PROOF_BOARD.map(claim)
/** how many proof-board rows are MEASURED (none yet) */
export const measuredCount = (): number => proofBoard().filter((c) => c.stamp === 'MEASURED').length

/* ------------------------------------------------------------------ */
/* Failures                                                             */
/* ------------------------------------------------------------------ */
const failureById = new Map(FAILURES.map((f) => [f.id, f]))
export function failure(id: string): Failure {
  const f = failureById.get(id)
  if (!f) throw new Error(`failures.ts has no failure "${id}"`)
  return f
}
export const failuresOf = (versionId: string): Failure[] => FAILURES.filter((f) => f.versionId === versionId)

/**
 * A version's failures split honestly: the ones with a day in the build records, oldest
 * first (a "by" day sorts on that day), and the ones with no recorded day (their order
 * is not known, so no order is claimed).
 */
export function failuresByDate(versionId: string) {
  const all = failuresOf(versionId)
  const dated = all.filter((f) => f.date !== null).sort((a, b) => (a.date as string).localeCompare(b.date as string))
  return { dated, undated: all.filter((f) => f.date === null) }
}

/**
 * How a failure's day is printed: "Nov 9, 2026", "by Nov 22, 2026" (the latest day it
 * could have happened), or the "date not recorded" text when the records give no day.
 */
export function failureWhen(f: Failure): string {
  if (f.date === null) return t(JOURNEY.noDate)
  return f.by ? t(JOURNEY.byDate).replace('{date}', fmtDate(f.date)) : fmtDate(f.date)
}

/**
 * The counter: "N things broke. N fixed. N dropped. N still open."
 * Fixed counts FIXED and REPLACED. The four numbers must add up for the reader, so this
 * throws if they do not (DECISIONS.md decision 5).
 */
export function failureCounts(list: Failure[] = FAILURES) {
  const broke = list.length
  const fixed = list.filter((f) => f.stamp === 'FIXED' || f.stamp === 'REPLACED').length
  const dropped = list.filter((f) => f.stamp === 'DROPPED').length
  const open = list.filter((f) => f.stamp === 'OPEN').length
  if (fixed + dropped + open !== broke) throw new Error(`Failure counter does not add up: ${fixed} + ${dropped} + ${open} ≠ ${broke}`)
  return { broke, fixed, dropped, open }
}
/** how many of the "fixed" are stamped Fixed and how many Replaced, for the note under the counter */
export function fixedSplit(list: Failure[] = FAILURES) {
  return { fixed: list.filter((f) => f.stamp === 'FIXED').length, replaced: list.filter((f) => f.stamp === 'REPLACED').length }
}
/** the sentence itself, e.g. "19 things broke. 14 fixed. 3 dropped. 2 still open." */
export function failureCounterText(list: Failure[] = FAILURES): string {
  const c = failureCounts(list)
  return `${c.broke} things broke. ${c.fixed} fixed. ${c.dropped} dropped. ${c.open} still open.`
}

/** word count of a failure card's four lines (the limit is 60) */
export const failureWords = (f: Failure): number =>
  [f.tried, f.happened, f.fix, f.rule]
    .filter((x) => x !== null)
    .map((x) => x.en.trim().split(/\s+/).length)
    .reduce((a, b) => a + b, 0)
/** word count of a version card (the limit is 50) */
export const versionWords = (v: Version): number =>
  [v.was, v.endedBy]
    .filter((x) => x !== null)
    .map((x) => x.en.trim().split(/\s+/).length)
    .reduce((a, b) => a + b, 0)

/* ------------------------------------------------------------------ */
/* The build dial                                                       */
/* ------------------------------------------------------------------ */
export const DIAL = { start: DIAL_START, end: SITE.asOf, days: daysBetween(DIAL_START, SITE.asOf) }

/** the failures the dial can place (they have a day in the records), and the ones it leaves out */
export function dialFailures() {
  return { placed: FAILURES.filter((f) => f.date !== null), leftOut: FAILURES.filter((f) => f.date === null) }
}

/**
 * What a day on the dial shows.
 * - `alive`: the versions being worked on that day (ideas included).
 * - `latest`: the newest version being worked on that day, or null when the records
 *   place no version on it (for example the days between Floodscout V7 and the rebuild).
 * - `before`: versions with no exact date, which all came before the dial starts.
 * - `happened`: the failures that had happened by that day. Only failures with a day in
 *   the build records are counted; a "by" day counts from that day, because that is the
 *   latest it could have happened. A failure with no recorded day is never placed.
 * - `of`: how many failures the dial can place at all; `leftOut`: how many it cannot.
 */
export function onDay(iso: string) {
  const started = VERSIONS.filter((v) => v.from !== null && v.from <= iso)
  const alive = started.filter((v) => v.to === null || v.to >= iso)
  // the newest version being worked on that day; null on a day our records place no version on
  const latest = alive.length ? alive[alive.length - 1] : null
  const before = VERSIONS.filter((v) => v.from === null)
  const { placed, leftOut } = dialFailures()
  const happened = placed.filter((f) => (f.date as string) <= iso)
  return { alive, latest, before, happened, of: placed.length, leftOut: leftOut.length, counts: failureCounts(happened) }
}

/* ------------------------------------------------------------------ */
/* Materials                                                            */
/* ------------------------------------------------------------------ */
/** how many receipt lines (bought and printed) have each status; `null` = not confirmed yet */
export function statusCounts() {
  const all = [...MATERIALS.map((m) => m.status), ...PRINTED.map((p) => p.status)]
  const counts = Object.fromEntries(PART_STATUS_ORDER.map((s) => [s, all.filter((x) => x === s).length])) as Record<PartStatus, number>
  return { counts, unconfirmed: all.filter((x) => x === null).length, total: all.length }
}

/**
 * The build cost shown on the site. Until every line has a confirmed status and a
 * price, that is the Nov 13 planning estimate, labelled as being recounted
 * (docs/site-v2/facts-conflicts.md D1). It is an ESTIMATE.
 */
/** the mark for a sum of receipt lines: "receipt" (paid) only if every priced line in it is, otherwise "estimate" */
function linesKind(lines: { priceKind: PriceKind | null }[]): PriceKind {
  return lines.every((l) => l.priceKind === null || l.priceKind === 'receipt') ? 'receipt' : 'estimate'
}

export function buildCost() {
  // "about $380": the total in won at the planning rate, rounded to the nearest $10
  const usd = Math.round(PLANNING_ESTIMATE.totalWon / PLANNING_ESTIMATE.usdRate / 10) * 10
  return { won: PLANNING_ESTIMATE.totalWon, usd, kind: 'estimate' as const, linesKind: linesKind([...MATERIALS, ...PRINTED]), date: PLANNING_ESTIMATE.date, recounting: true }
}

/** Sum of the lines confirmed ON THE ROBOT so far, and how many of them have no price yet. */
export function onRobotSoFar() {
  const parts = MATERIALS.filter((m) => m.status === 'ON')
  const printed = PRINTED.filter((p) => p.status === 'ON')
  const priced = parts.filter((m) => m.unitWon !== null)
  return {
    won: priced.reduce((s, m) => s + (m.qty ?? 1) * (m.unitWon as number), 0) + printed.reduce((s, p) => s + p.won, 0),
    lines: parts.length + printed.length,
    noPrice: parts.length - priced.length,
    // a sum is "paid" only if every price in it is
    kind: linesKind([...parts, ...printed]),
  }
}

/**
 * "What it cost us to learn": the dead, wrong and replaced parts (LEARNED_IDS). Shown as
 * a count of receipt lines, because no real prices have been supplied (BRIEF.md section 4).
 * A line can be more than one piece (4 hose clamps are one line).
 */
export function costToLearn() {
  const ids = new Set<string>(LEARNED_IDS)
  const lines = [...MATERIALS, ...PRINTED].filter((x) => ids.has(x.id))
  if (lines.length !== LEARNED_IDS.length) throw new Error('LEARNED_IDS names a line that is not on the receipt')
  return { lines: lines.length, ids: [...LEARNED_IDS] as string[], hasRealPrices: false as const }
}

/** Revenue estimates: each is a share of the build cost, rounded to the nearest $5. All ESTIMATE. */
export function revenue() {
  const usd = buildCost().usd
  // the plain product, so a reader can check it: 20% of $380 is $76
  return MONEY.revenue.items.map((r) => ({ ...r, usd: Math.round(usd * r.multiple), kind: 'estimate' as const }))
}

/** EMILY's published price ÷ our build estimate, as "about 1/N" */
export const emilyRatio = (): number => Math.round(MONEY.compare.emily.usd / buildCost().usd)

/* ------------------------------------------------------------------ */
/* Version lookups                                                      */
/* ------------------------------------------------------------------ */
export const version = (id: string): Version | undefined => VERSIONS.find((v) => v.id === id)

/* ------------------------------------------------------------------ */
/* Sentences that contain a count are checked against the data          */
/* ------------------------------------------------------------------ */
// The sonar evidence line says "Three tries": fail loudly if the failure list stops agreeing.
if (claim('sonar').failureIds.length !== 3) throw new Error('status.ts says "Three tries" for sonar, but its failure list is not three long')
