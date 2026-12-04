import { GROUP_ORDER, MATERIALS, PRINTED } from '../../data/materials'
import { RECEIPT } from '../../data/receipt'
import type { PartStatus, PriceKind } from '../../data/status'
import { t } from '../../data/text'
import { fill } from './format'
import { GROUP_LABELS, L } from './labels'

/**
 * The lines of the receipt, in the order they are printed: the bought parts group by
 * group, then the printed parts. Built from materials.ts; nothing is typed here.
 */
export interface Line {
  id: string
  /** printed parts only: which plate it came off */
  plate: string | null
  name: string
  does: string
  amount: number | null
  kind: PriceKind | null
  status: PartStatus | null
  note: string | null
  failureId: string | null
}

/** One group of the receipt: a group of bought parts, or the printed parts. */
export interface Section {
  key: string
  /** an anchor other pages link to */
  id?: string
  title: string
  lines: Line[]
}

/** The statuses that strike a line's name and price through: the part is gone. */
export const GONE: (PartStatus | null)[] = ['DEAD', 'CANCELLED', 'RETURNED']

/** The receipt in order: one section per group in GROUP_ORDER, then the printed parts. */
function sections(): Section[] {
  const bought: Section[] = GROUP_ORDER.map((group) => ({
    key: group,
    title: t(GROUP_LABELS[group]),
    lines: MATERIALS.filter((m) => m.group === group).map((m) => ({
      id: m.id,
      plate: null,
      // a line with no recorded count prints its name alone
      name: m.qty === null ? t(m.name) : fill(L.qtyName, { qty: m.qty, name: t(m.name) }),
      does: t(m.does),
      amount: m.qty === null || m.unitWon === null ? null : m.qty * m.unitWon,
      kind: m.priceKind,
      status: m.status,
      note: m.note && t(m.note),
      failureId: m.failureId,
    })),
  }))
  const printed: Section = {
    key: 'printed',
    id: 'printed',
    title: t(RECEIPT.printedHeadline),
    lines: PRINTED.map((p) => ({ id: p.id, plate: t(p.plate), name: t(p.parts), does: t(p.job), amount: p.won, kind: p.priceKind, status: p.status, note: p.note && t(p.note), failureId: p.failureId })),
  }
  return [...bought, printed]
}

/** every section of the receipt, in order */
export const RECEIPT_SECTIONS = sections()
/** every line of the receipt, in the order it is printed */
export const RECEIPT_LINES: Line[] = RECEIPT_SECTIONS.flatMap((section) => section.lines)
