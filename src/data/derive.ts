import { CLAIMS, type Claim, type PriceKind } from './status'
import { FAILURES, type Failure } from './failures'
import { VERSIONS, type Version } from './versions'
import { JOURNEY } from './journey'
import { MATERIALS, PRINTED, PLANNING_ESTIMATE, onTheList } from './materials'
import { MONEY } from './money'
import { SITE } from './site'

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
export const AS_OF = SITE.asOf
export const AS_OF_LABEL = fmtDate(SITE.asOf)

/** 535510 → '535,510' */
export const won = (n: number): string => n.toLocaleString('en-US')

/* ------------------------------------------------------------------ */
/* Claims (the team's records in status.ts; no page shows their stamps) */
/* ------------------------------------------------------------------ */
const claimById = new Map(CLAIMS.map((c) => [c.id, c]))
export function claim(id: string): Claim {
  const c = claimById.get(id)
  if (!c) throw new Error(`status.ts has no claim "${id}"`)
  return c
}

/* ------------------------------------------------------------------ */
/* Failures                                                             */
/* ------------------------------------------------------------------ */
const failureById = new Map(FAILURES.map((f) => [f.id, f]))
export function failure(id: string): Failure {
  const f = failureById.get(id)
  if (!f) throw new Error(`failures.ts has no failure "${id}"`)
  return f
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
/** the sentence itself, e.g. "19 things broke. 14 fixed. 3 dropped. 2 still open." */
export function failureCounterText(list: Failure[] = FAILURES): string {
  const c = failureCounts(list)
  return `${c.broke} things broke. ${c.fixed} fixed. ${c.dropped} dropped. ${c.open} still open.`
}

/* ------------------------------------------------------------------ */
/* Materials                                                            */
/* ------------------------------------------------------------------ */
/**
 * The build cost shown on the site: our planning estimate for one robot, parts and
 * printing. It is an ESTIMATE.
 */
/** the mark for a sum of receipt lines: "receipt" (paid) only if every priced line in it is, otherwise "estimate" */
function linesKind(lines: { priceKind: PriceKind | null }[]): PriceKind {
  return lines.every((l) => l.priceKind === null || l.priceKind === 'receipt') ? 'receipt' : 'estimate'
}

export function buildCost() {
  // "about $380": the total in won at the planning rate, rounded to the nearest $10
  const usd = Math.round(PLANNING_ESTIMATE.totalWon / PLANNING_ESTIMATE.usdRate / 10) * 10
  return { won: PLANNING_ESTIMATE.totalWon, usd, kind: 'estimate' as const, linesKind: linesKind([...MATERIALS, ...PRINTED]), date: PLANNING_ESTIMATE.date }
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

/** Journey says "Four chapters" in its lead and in the menu: the data must have four. */
if (JOURNEY.chapters.length !== 4) throw new Error(`journey.ts says "Four chapters" but has ${JOURNEY.chapters.length}`)

/** the lines on the Materials page's parts list (bought and printed), the same count the page prints */
export const partsListCount = (): number => MATERIALS.filter((m) => onTheList(m.id)).length + PRINTED.filter((p) => onTheList(p.id)).length
