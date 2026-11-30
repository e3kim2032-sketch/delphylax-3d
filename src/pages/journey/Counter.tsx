import { Fragment } from 'react'
import { failureCounterText, fixedSplit } from '../../data/derive'
import { FAILURES } from '../../data/failures'
import { JOURNEY } from '../../data/journey'
import { FAILURE_STAMPS, FAILURE_STAMP_ORDER } from '../../data/status'
import { t } from '../../data/text'
import { SegmentBar, type Segment } from '../../ui'
import { fill } from './fill'

/** every failure by how it ended, in the legend's order: one cell of the bar per failure */
function outcomes(): Segment[] {
  const segments = FAILURE_STAMP_ORDER.map((s) => ({ id: s, label: t(FAILURE_STAMPS[s].label), count: FAILURES.filter((f) => f.stamp === s).length, tone: s.toLowerCase() }))
  // the cells must add up to the number of failures, or the bar would draw a count that is not true
  const cells = segments.reduce((sum, s) => sum + s.count, 0)
  if (cells !== FAILURES.length) throw new Error(`The outcome bar does not add up: ${cells} cells for ${FAILURES.length} failures`)
  return segments
}

/**
 * The page head: how many things broke, were fixed, were dropped and are still open,
 * counted from the failure data, and the same count drawn as a bar of one cell per failure.
 */
export function Counter() {
  const text = failureCounterText()
  // four short sentences; a line may break between two of them, never inside one
  const sentences = text.match(/[^.]+\./g) ?? [text]
  const split = fixedSplit()
  return (
    <header className="jr-head">
      <h1 className="jr-counter">
        {sentences.map((s, i) => {
          const [, n, rest] = /^\s*(\d+)(.*)$/.exec(s) ?? [null, '', s]
          return (
            <Fragment key={s}>
              <span>
                {n && <b className={i === 0 ? 'jr-counter__first' : undefined}>{n}</b>}
                {rest}
              </span>{' '}
            </Fragment>
          )
        })}
      </h1>
      <SegmentBar segments={outcomes()} label={t(JOURNEY.legend.stamps)} />
      <p className="page-lead">{t(JOURNEY.sub)}</p>
      <p className="mt-2 text-base leading-relaxed text-[#aab8c2]">{fill(JOURNEY.fixedNote, { fixed: String(split.fixed), replaced: String(split.replaced) })}</p>
    </header>
  )
}
