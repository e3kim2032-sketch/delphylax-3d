import { tx, type Text } from '../../data/text'
import type { Group } from '../../data/materials'

/**
 * The small labels of the Materials page that the data files do not have. The page's
 * own text lives in `src/data/receipt.ts` and `src/data/money.ts`; what is left here is
 * the patterns that put a number, a name or a unit into a line. No label holds a fact.
 */
export const L = {
  noPriceLegend: tx('A line with no price on file says “{label}”.'),
  /** what the status bar counts, read out by a screen reader before its figures */
  barName: tx('{total} receipt lines by where the part is now'),
  /** a name set before a link: "Failure story: …" */
  labelled: tx('{label}:'),
  /** the name of the list of status meanings, and of the button that unfolds it on a phone */
  meaningsName: tx('What the statuses mean'),
  /** the line under the filter chips, read out when a chip is chosen */
  showingAll: tx('Showing all {total} lines'),
  showingSome: tx('Showing {n} of {total} lines: {label}'),
  countLine: tx('{label}: {n}'),
  /** the print counter: the big number is the line being printed, this is the rest of it */
  lineOf: tx('Line {n} of {total}'),
  ofTotal: tx('of {total} lines'),
  /** on a folded group card: how many lines it holds, and how many of them have no price ("3 with no price yet") */
  lineCount: tx('{n} lines'),
  lineCountOne: tx('{n} line'),
  unpricedCount: tx('{n} with {label}'),
  /** no-break spaces on both sides of ×, so "2 ×" never breaks from the first word of the name */
  qtyName: tx('{qty} × {name}'),
  wonAmount: tx('{won} won'),
  wonAndUsd: tx('{won} won, about {usd}'),
  aboutUsd: tx('about {usd}'),
  /** the signs of the sum in the totals: parts + printing = total */
  plus: tx('+'),
  /** the division behind the ratio in the money block: "$10,000 ÷ $380 ≈ 26" */
  division: tx('{a} ÷ {b} ≈ {n}'),
  equals: tx('='),
  listSeparator: tx('; '),
} as const

/** The group names. In the data they are English keys; this is their reader-facing text. */
export const GROUP_LABELS: Record<Group, Text> = {
  Body: tx('Body'),
  Power: tx('Power'),
  Control: tx('Control'),
  Sensors: tx('Sensors'),
  'Lights and sound': tx('Lights and sound'),
  'Pod and markers': tx('Pod and markers'),
  Hardware: tx('Hardware'),
  Tools: tx('Tools'),
}
