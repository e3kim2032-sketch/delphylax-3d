import { GROUP_ORDER, MATERIALS, PRINTED, onTheList } from '../../data/materials'
import { RECEIPT } from '../../data/receipt'
import type { PriceKind } from '../../data/status'
import { t } from '../../data/text'
import { fill } from './format'
import { GROUP_LABELS, L } from './labels'

/**
 * The lines of the parts list, in the order they are printed: the bought parts group by
 * group, then the printed parts. Built from materials.ts; nothing is typed here. The lines
 * in OFF_THE_LIST (broken, spare, a tool, the marker dropper) are left out.
 */
export interface Line {
  id: string
  /** printed parts only: which plate it came off */
  plate: string | null
  name: string
  does: string
  amount: number | null
  kind: PriceKind | null
}

/** One group of the list: a group of bought parts, or the printed parts. */
export interface Section {
  key: string
  /** an anchor other pages link to */
  id?: string
  title: string
  lines: Line[]
}

/** The list in order: one section per group in GROUP_ORDER (empty groups left out), then the printed parts. */
function sections(): Section[] {
  const bought: Section[] = GROUP_ORDER.map((group) => ({
    key: group,
    title: t(GROUP_LABELS[group]),
    lines: MATERIALS.filter((m) => m.group === group && onTheList(m.id)).map((m) => ({
      id: m.id,
      plate: null,
      // a line with no recorded count prints its name alone
      name: m.qty === null ? t(m.name) : fill(L.qtyName, { qty: m.qty, name: t(m.name) }),
      does: t(m.does),
      amount: m.qty === null || m.unitWon === null ? null : m.qty * m.unitWon,
      kind: m.priceKind,
    })),
  }))
  const printed: Section = {
    key: 'printed',
    id: 'printed',
    title: t(RECEIPT.printedHeadline),
    lines: PRINTED.filter((p) => onTheList(p.id)).map((p) => ({ id: p.id, plate: t(p.plate), name: t(p.parts), does: t(p.job), amount: p.won, kind: p.priceKind })),
  }
  return [...bought, printed].filter((section) => section.lines.length > 0)
}

/** every section of the list, in order */
export const RECEIPT_SECTIONS = sections()
/** every line of the list, in the order it is printed */
export const RECEIPT_LINES: Line[] = RECEIPT_SECTIONS.flatMap((section) => section.lines)

/** what we paid for the lines on the list: the bought parts and the printing, in won, and how many lines have no price */
export function paidForList() {
  const bought = RECEIPT_SECTIONS.filter((s) => s.key !== 'printed').flatMap((s) => s.lines)
  const printed = RECEIPT_SECTIONS.find((s) => s.key === 'printed')?.lines ?? []
  const sum = (lines: Line[]) => lines.reduce((total, line) => total + (line.amount ?? 0), 0)
  // every price on the list is ours, and must carry its mark
  for (const line of RECEIPT_LINES) if (line.amount !== null && line.kind === null) throw new Error(`materials.ts: ${line.id} has a price with no mark`)
  const kinds = new Set(RECEIPT_LINES.filter((l) => l.amount !== null).map((l) => l.kind))
  return { parts: sum(bought), printing: sum(printed), noPrice: RECEIPT_LINES.filter((l) => l.amount === null).length, kind: (kinds.size === 1 && kinds.has('receipt') ? 'receipt' : 'estimate') as PriceKind }
}
