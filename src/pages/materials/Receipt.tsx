import { Fragment, useEffect, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { ChevronDown } from 'lucide-react'
import { won } from '../../data/derive'
import { GROUP_ORDER, MATERIALS, PRINTED } from '../../data/materials'
import { RECEIPT } from '../../data/receipt'
import type { PartStatus, PriceKind } from '../../data/status'
import { t } from '../../data/text'
import { PriceMark, Stamp } from '../../ui'
import { matches, type Choice } from './choice'
import { Filter } from './Filter'
import { fill } from './format'
import { GROUP_LABELS, L } from './labels'
import { PriceKey } from './PriceKey'
import { FailureLink } from './shared'

/** One line of the receipt, bought or printed, ready to draw. */
interface Line {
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
interface Section {
  key: string
  /** an anchor other pages link to */
  id?: string
  title: string
  lines: Line[]
}

/** The statuses that strike a line's name and price through: the part is gone. */
const GONE: (PartStatus | null)[] = ['DEAD', 'CANCELLED', 'RETURNED']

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

/** How many text lines a sentence takes when about `perLine` characters fit on one. */
const wraps = (text: string, perLine: number): number => Math.max(1, Math.ceil(text.length / perLine))

/** Roughly how tall a group is on a laptop, in pixels, so the two columns can be balanced before anything is drawn. */
const height = (section: Section): number =>
  88 + section.lines.reduce((sum, line) => sum + 62 + wraps(line.does, 50) * 25 + (line.note || line.failureId ? 6 : 0) + (line.note ? wraps(line.note, 66) * 25 : 0) + (line.failureId ? 25 : 0), 0)

/** What one group out of reading order costs when the columns are balanced, in pixels of height difference. */
const OUT_OF_ORDER = 90

/**
 * Deals the groups into two columns of about the same height. Each column keeps the
 * receipt's order and a group never splits. One group is far longer than the rest, so a
 * plain cut leaves one column a screen shorter: a group may move to the other column when
 * that evens them out. Nine groups are 256 ways to deal, so every one is tried.
 */
function twoColumns(all: Section[]): Section[][] {
  if (all.length < 2) return [all]
  const heights = all.map(height)
  const total = heights.reduce((a, b) => a + b, 0)
  let best = { score: Infinity, right: 0 }
  // bit i of `right` set = group i + 1 sits in the right column; the first group is always on the left
  for (let right = 1; right < 1 << (all.length - 1); right++) {
    const onRight = (i: number): boolean => i > 0 && (right & (1 << (i - 1))) !== 0
    let left = 0
    let moved = 0
    let rightSoFar = 0
    all.forEach((_, i) => {
      if (onRight(i)) rightSoFar++
      else {
        left += heights[i]
        // a left group that comes after right groups in the receipt's order
        if (rightSoFar > 0) moved++
      }
    })
    const score = Math.abs(total - 2 * left) + moved * OUT_OF_ORDER
    if (score < best.score) best = { score, right }
  }
  const isRight = (i: number): boolean => i > 0 && (best.right & (1 << (i - 1))) !== 0
  return [all.filter((_, i) => !isRight(i)), all.filter((_, i) => isRight(i))]
}

/** Does the window match a media query? Kept in step when the window is resized or turned. */
function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}
/** wide enough for two columns; below that the groups are one column, in the receipt's order */
const WIDE = '(min-width: 1024px)'
/** a phone: the groups fold, so the receipt is not ten screens of scrolling */
const NARROW = '(max-width: 639px)'

/** The whole receipt. The data is fixed, so it is set out once. */
const RECEIPT_SECTIONS = sections()

/** The group and the line an anchor like "m-tilt-sensor" names, if it names a receipt line. */
function lineAt(anchor: string): { section: Section; line: Line } | null {
  for (const section of RECEIPT_SECTIONS) {
    const line = section.lines.find((x) => `m-${x.id}` === anchor)
    if (line) return { section, line }
  }
  return null
}
/** the anchor in the address bar, without its "#" */
const anchorNow = (): string => decodeURIComponent(window.location.hash.slice(1))
/** the id of a group's list of lines, for the button that folds it */
const linesId = (section: Section): string => `mt-lines-${section.key.toLowerCase().replace(/\s+/g, '-')}`

/**
 * What a group's heading says beside its name: how many lines it holds, their subtotal, and
 * how many of them have no price. The subtotal is the sum of the prices printed on the group's own
 * lines; it is left out if those prices do not all carry the same mark.
 */
function GroupMeta({ section }: { section: Section }) {
  const priced = section.lines.filter((line) => line.amount !== null)
  const kinds = new Set(priced.map((line) => line.kind))
  const unpriced = section.lines.length - priced.length
  return (
    <span className="mt-meta">
      <span>
        <Counted text={t(section.lines.length === 1 ? L.lineCountOne : L.lineCount)} n={section.lines.length} />
      </span>
      {priced.length > 0 && kinds.size === 1 && (
        <span data-subtotal>
          <span className="num">{won(priced.reduce((sum, line) => sum + (line.amount as number), 0))}</span> <PriceMark kind={priced[0].kind} />
        </span>
      )}
      {unpriced > 0 && (
        <span>
          <Counted text={t(L.unpricedCount).replace('{label}', t(RECEIPT.noPrice))} n={unpriced} />
        </span>
      )}
    </span>
  )
}

/** A label with a count in it ("{n} lines"): the words in the body face, the number in the measuring face. */
function Counted({ text, n }: { text: string; n: number }) {
  const [before, after = ''] = text.split('{n}')
  return (
    <>
      {before}
      <span className="num">{n}</span>
      {after}
    </>
  )
}

/**
 * One receipt line: quantity and name, what it does, its note and its failure story; at the
 * right the price with its mark, and under it (beside it on a phone) where the part is
 * now, as a plain stamp: a coloured square and the word, no box.
 */
function ReceiptLine({ line }: { line: Line }) {
  // one of our prices is never shown without its mark
  if (line.amount !== null && line.kind === null) throw new Error('materials.ts has a price with no estimate or receipt mark')
  const gone = GONE.includes(line.status)
  return (
    <li className={gone ? 'mt-line mt-line--gone' : 'mt-line'} id={`m-${line.id}`} data-status={line.status ?? 'UNCONFIRMED'}>
      <div className="mt-line__name">
        <span className="mt-name">{line.name}</span>
        {/* printed parts: which plate it came off, after the name */}
        {line.plate && <span className="mt-plate">{line.plate}</span>}
      </div>
      <div className="mt-line__price">
        {line.amount === null ? (
          <span className="mt-noprice">{t(RECEIPT.noPrice)}</span>
        ) : (
          <>
            <span className="mt-amount">{won(line.amount)}</span> <PriceMark kind={line.kind} />
          </>
        )}
      </div>
      <div className="mt-line__does">{line.does}</div>
      <div className="mt-line__stamp">
        <Stamp kind="part" value={line.status} size="small" plain />
      </div>
      {(line.note || line.failureId) && (
        <div className="mt-line__more">
          {line.note && <span className="block">{line.note}</span>}
          {line.failureId && (
            <span className="block">
              {fill(L.labelled, { label: t(RECEIPT.columns.failure) })} <FailureLink id={line.failureId} />
            </span>
          )}
        </div>
      )}
    </li>
  )
}

/**
 * The receipt: one ledger. Each group is a ruled heading row with its lines under it, on
 * the page's own ground, with no frame around it. Two balanced columns on a laptop with one
 * hairline between them; one column in the receipt's order on a phone. The status bar above
 * it chooses which lines are shown; a group with no line left is not drawn.
 *
 * On a phone the groups fold: each heading is a button, and only the first group is open
 * on arrival. A folded group keeps its lines in the page, hidden. While a status is
 * chosen every group with a matching line is open; back on "All" the groups are as the
 * reader left them. A link to a line opens its group first, so the line can be seen.
 */
export function Receipt() {
  const [chosen, setChosen] = useState<Choice>('ALL')
  // the groups open on a phone: the first one, and the group of the line the address points at
  const [open, setOpen] = useState<Set<string>>(() => {
    const arrived = lineAt(anchorNow())
    return new Set(arrived ? [RECEIPT_SECTIONS[0].key, arrived.section.key] : [RECEIPT_SECTIONS[0].key])
  })
  const wide = useMedia(WIDE)
  const narrow = useMedia(NARROW)

  // A link on this page to a line: the browser has already looked for it, and a folded
  // group or a status filter may have kept it out of sight. Open its group, drop a filter
  // that hides it, draw, then go to the anchor again so it is scrolled to and highlighted.
  useEffect(() => {
    const onHash = () => {
      const target = lineAt(anchorNow())
      if (!target) return
      flushSync(() => {
        setOpen((before) => new Set(before).add(target.section.key))
        setChosen((before) => (matches(before, target.line.status) ? before : 'ALL'))
      })
      window.location.replace(window.location.hash)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const shown = RECEIPT_SECTIONS.map((section) => ({ ...section, lines: section.lines.filter((line) => matches(chosen, line.status)) })).filter((section) => section.lines.length > 0)
  const count = shown.reduce((sum, section) => sum + section.lines.length, 0)
  // groups fold only on a phone, and only while every line is shown
  const folding = narrow && chosen === 'ALL'
  const toggle = (key: string) =>
    setOpen((before) => {
      const next = new Set(before)
      if (!next.delete(key)) next.add(key)
      return next
    })
  return (
    <section id="parts" className="sec">
      <h2 className="sec-title">{t(RECEIPT.partsHeadline)}</h2>
      <Filter chosen={chosen} onChoose={setChosen} shown={count} narrow={narrow} />
      <PriceKey />
      <div className="mt-sheet">
        {(wide ? twoColumns(shown) : [shown]).map((column, i) => (
          <Fragment key={column[0].key}>
            {/* the one hairline between the two columns */}
            {i > 0 && <div className="mt-sheet__rule" aria-hidden />}
            <div className="mt-column">
              {column.map((section) => {
                const isOpen = !folding || open.has(section.key)
                return (
                  <article key={section.key} id={section.id} className="mt-group" data-group={section.key}>
                    <header className="mt-group-head">
                      <h3 className="mt-group-title">
                        {folding ? (
                          <button type="button" className="mt-fold" aria-expanded={isOpen} aria-controls={linesId(section)} onClick={() => toggle(section.key)}>
                            <span className="mt-fold__text">
                              <span>{section.title}</span>
                              <GroupMeta section={section} />
                            </span>
                            <ChevronDown aria-hidden size={20} />
                          </button>
                        ) : (
                          section.title
                        )}
                      </h3>
                      {/* wider screens: the count and subtotal at the right of the heading (a phone has them in its button); not under a filter, where the group holds only some of its lines */}
                      {chosen === 'ALL' && !narrow && <GroupMeta section={section} />}
                    </header>
                    <ul className="mt-lines" id={linesId(section)} hidden={!isOpen}>
                      {section.lines.map((line) => (
                        <ReceiptLine key={line.id} line={line} />
                      ))}
                    </ul>
                  </article>
                )
              })}
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  )
}
