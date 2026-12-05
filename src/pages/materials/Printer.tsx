import { Fragment, useContext, useEffect, useMemo, useRef, useState } from 'react'
import photos from 'virtual:photos'
import { AS_OF, AS_OF_LABEL, won } from '../../data/derive'
import { RECEIPT } from '../../data/receipt'
import { PART_STATUSES, PART_STATUS_ORDER, PART_STATUS_UNCONFIRMED, type PartStatus } from '../../data/status'
import { t } from '../../data/text'
import { Fold, KnightSpot, PageContext, PriceMark, Stamp } from '../../ui'
import { fill } from './format'
import { L } from './labels'
import { GONE, RECEIPT_LINES, RECEIPT_SECTIONS, type Line } from './lines'
import { PriceKey } from './PriceKey'
import { FailureLink } from './shared'
import './printer.css'

/*
  THE RECEIPT PRINTS ITSELF.

  The parts list is a strip of till paper. As the page scrolls, a print head moves down
  it and each line is inked as the head passes: its name, its price with the estimate or
  receipt mark, and where the part is now. Beside the paper:

    - a counter, "Line n of 52";
    - a strip of 52 cells, one per line in print order, each taking its status colour as
      its line is printed (the whole build as one barcode);
    - the tallies by status, counting up to the same numbers the rest of the site shows;
    - the line under the head, in full: what the part does, its note, its failure story,
      and its photo when there is a real one in public/photos/materials/<id>.jpg.

  Choosing a line holds it in that panel; choosing a status dims every other line.
  Nothing is animated for its own sake: with reduced motion the whole receipt is simply
  printed, and every line is in the page from the start for search and screen readers.
*/

type Choice = PartStatus | 'UNCONFIRMED' | null
const keyOf = (status: PartStatus | null): PartStatus | 'UNCONFIRMED' => status ?? 'UNCONFIRMED'
const tone = (status: PartStatus | null): string => `tone--${keyOf(status).toLowerCase()}`
const labelOf = (key: PartStatus | 'UNCONFIRMED'): string => t(key === 'UNCONFIRMED' ? PART_STATUS_UNCONFIRMED.label : PART_STATUSES[key].label)
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** the real photo of a part, if Eddie has put one in public/photos/materials/ */
function photoOf(id: string): string | null {
  return photos.find((file) => new RegExp(`^materials/${id}\\.(jpe?g|png|webp|avif)$`, 'i').test(file)) ?? null
}

/** The part under the print head (or the one the reader chose), in full. */
function Detail({ line, n, total }: { line: Line; n: number; total: number }) {
  const { root } = useContext(PageContext)
  const photo = photoOf(line.id)
  return (
    <div className="pr-detail" aria-live="off">
      {photo && (
        <figure className="pr-photo">
          <img src={`${root}photos/${photo}`} alt={line.name} loading="lazy" decoding="async" />
        </figure>
      )}
      <p className="pr-detail__n">{fill(L.lineOf, { n, total })}</p>
      <h3 className="pr-detail__name">{line.name}</h3>
      <p className="pr-detail__does">{line.does}</p>
      <div className="pr-detail__stamp">
        <Stamp kind="part" value={line.status} plain />
      </div>
      {line.note && <p className="pr-detail__note">{line.note}</p>}
      {line.failureId && (
        <p className="pr-detail__note">
          {fill(L.labelled, { label: t(RECEIPT.columns.failure) })} <FailureLink id={line.failureId} />
        </p>
      )}
    </div>
  )
}

export function Printer() {
  const total = RECEIPT_LINES.length
  const paper = useRef<HTMLDivElement>(null)
  // how many lines are printed. Everything is printed until the page starts to move it.
  const [printed, setPrinted] = useState(total)
  const [live, setLive] = useState(false)
  const [held, setHeld] = useState<string | null>(null)
  const [only, setOnly] = useState<Choice>(null)

  // a link to one line ("materials/#m-esp32-1") arrives with that line held
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1)).replace(/^m-/, '')
      if (RECEIPT_LINES.some((line) => line.id === id)) setHeld(id)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  // the print head: a line is printed once its middle has passed 62% of the way down the window
  useEffect(() => {
    const el = paper.current
    if (!el || REDUCED) return
    let mids: number[] = []
    const measure = () => {
      mids = [...el.querySelectorAll<HTMLElement>('[data-line]')].map((li) => li.offsetTop + li.offsetHeight / 2)
    }
    measure()
    setLive(true)
    let raf = 0
    let last = -1
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const head = window.innerHeight * 0.62 - el.getBoundingClientRect().top
      let n = 0
      while (n < mids.length && mids[n] <= head) n++
      if (n !== last) {
        last = n
        setPrinted(n)
      }
    }
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null
    ro?.observe(el)
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [])

  const index = useMemo(() => new Map(RECEIPT_LINES.map((line, i) => [line.id, i])), [])
  const heldAt = held === null ? -1 : (index.get(held) ?? -1)
  // the line shown in full: the one the reader chose, else the one under the head
  const at = heldAt >= 0 ? heldAt : Math.max(0, Math.min(total, printed) - 1)
  const shown = RECEIPT_LINES[at]

  // the tallies count the lines printed so far; printed in full they are the site's own counts
  // "Place not recorded" is listed only while some line has no place (since Dec 4, 2026 none does)
  const keys: (PartStatus | 'UNCONFIRMED')[] = RECEIPT_LINES.some((line) => line.status === null) ? [...PART_STATUS_ORDER, 'UNCONFIRMED'] : [...PART_STATUS_ORDER]
  const tally = (key: PartStatus | 'UNCONFIRMED'): number => RECEIPT_LINES.slice(0, printed).filter((line) => keyOf(line.status) === key).length
  const [asOfBefore, asOfAfter = ''] = t(RECEIPT.asOf).split('{date}')

  return (
    <section id="parts" className="pr" data-live={live} data-only={only ?? undefined}>
      <div className="pr-side">
        <div className="pr-side__in">
          <h2 className="pr-title">{t(RECEIPT.partsHeadline)}</h2>
          <p className="pr-count" aria-hidden={live}>
            <b>{String(Math.min(total, Math.max(printed, live ? 0 : total))).padStart(2, '0')}</b>
            <span>{fill(L.ofTotal, { total })}</span>
          </p>

          {/* the build as one barcode: a cell per line, in print order, coloured as it is printed */}
          <div className="pr-code" role="img" aria-label={fill(L.barName, { total })}>
            {RECEIPT_LINES.map((line, i) => (
              <i key={line.id} className={tone(line.status)} data-on={i < printed} data-cur={i === at} />
            ))}
          </div>

          {/* the tallies double as a filter: choosing one dims every other line on the paper */}
          <ul className="pr-tally">
            {keys.map((key) => (
              <li key={key}>
                <button type="button" className={`tone--${key.toLowerCase()}`} aria-pressed={only === key} onClick={() => setOnly(only === key ? null : key)}>
                  <i aria-hidden />
                  <b>{tally(key)}</b>
                  <span>{labelOf(key)}</span>
                </button>
              </li>
            ))}
          </ul>

          <Detail line={shown} n={at + 1} total={total} />

          <Fold label={t(RECEIPT.marksLabel)}>
            <PriceKey />
          </Fold>
        </div>
      </div>

      <div className="pr-paper" ref={paper}>
        {/* the knight sits on the top of the receipt, watching it print */}
        <KnightSpot className="pr-knight" />
        <header className="pr-paper__head">
          <b>{t(RECEIPT.headline)}</b>
          <span>
            {asOfBefore}
            <time dateTime={AS_OF}>{AS_OF_LABEL}</time>
            {asOfAfter}
          </span>
          <span>{t(RECEIPT.currency)}</span>
        </header>
        {RECEIPT_SECTIONS.map((section) => (
          <Fragment key={section.key}>
            <h3 className="pr-group" id={section.id}>
              {section.title}
            </h3>
            <ul>
              {section.lines.map((line) => {
                const i = index.get(line.id) ?? 0
                const gone = GONE.includes(line.status)
                // one of our prices is never shown without its mark
                if (line.amount !== null && line.kind === null) throw new Error('materials.ts has a price with no estimate or receipt mark')
                return (
                  <li key={line.id} id={`m-${line.id}`} className={`pr-line ${tone(line.status)}`} data-line data-on={i < printed} data-cur={i === at} data-gone={gone || undefined} data-status={keyOf(line.status)}>
                    <button type="button" className="pr-line__row" aria-pressed={held === line.id} onClick={() => setHeld(held === line.id ? null : line.id)}>
                      <span className="pr-line__name">
                        {line.name}
                        {line.plate && <small> {line.plate}</small>}
                      </span>
                      <span className="pr-line__dots" aria-hidden />
                      <span className="pr-line__price">
                        {line.amount === null ? (
                          t(RECEIPT.noPrice)
                        ) : (
                          <>
                            {won(line.amount)} <PriceMark kind={line.kind} />
                          </>
                        )}
                      </span>
                    </button>
                    <span className="pr-line__stamp">
                      <Stamp kind="part" value={line.status} size="small" plain />
                    </span>
                    {/* on a phone the chosen line opens in place; a wide screen shows it in the panel beside the paper */}
                    <div className="pr-line__more">
                      <p>{line.does}</p>
                      {line.note && <p>{line.note}</p>}
                      {line.failureId && (
                        <p>
                          {fill(L.labelled, { label: t(RECEIPT.columns.failure) })} <FailureLink id={line.failureId} />
                        </p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </Fragment>
        ))}
        <footer className="pr-paper__foot">
          <span>{t(RECEIPT.lineTotal)}</span>
          <span>{t(RECEIPT.noReceipts)}</span>
        </footer>
      </div>
    </section>
  )
}
