import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { statusCounts } from '../../data/derive'
import { RECEIPT } from '../../data/receipt'
import { PART_STATUSES, PART_STATUS_ORDER, PART_STATUS_UNCONFIRMED, type PartStatus } from '../../data/status'
import { t } from '../../data/text'
import { SegmentBar, Stamp, type Segment } from '../../ui'
import { fill } from './format'
import { L } from './labels'
import type { Choice } from './choice'

/** the status a filter choice stands for on a stamp (`null` = not confirmed yet) */
const stampOf = (choice: Choice): PartStatus | null => (choice === 'UNCONFIRMED' || choice === 'ALL' ? null : choice)

/**
 * The one interaction of this page, and its picture: every receipt line as one cell of a
 * bar, coloured by where the part is now. The key under the bar is the filter: choosing a
 * status shows only its lines, choosing it again (or "All") shows every line.
 *
 * What a status means is always in reach, so "On the robot" is not read as "proven":
 * beside each entry of the key on a wide screen, behind a button on a phone, and for a
 * chosen status as one sentence under the key.
 */
export function Filter({ chosen, onChoose, shown, narrow }: { chosen: Choice; onChoose: (choice: Choice) => void; shown: number; narrow: boolean }) {
  const [open, setOpen] = useState(false)
  const { counts, unconfirmed, total } = statusCounts()
  const segments: (Segment & { id: Choice })[] = [
    ...PART_STATUS_ORDER.map((status) => ({ id: status as Choice, label: t(PART_STATUSES[status].label), count: counts[status], tone: status.toLowerCase(), meaning: t(PART_STATUSES[status].meaning) })),
    { id: 'UNCONFIRMED', label: t(PART_STATUS_UNCONFIRMED.label), count: unconfirmed, tone: 'unconfirmed', meaning: t(PART_STATUS_UNCONFIRMED.meaning) },
  ]
  // the bar draws one cell per line: never draw a bar that is not the whole receipt
  if (segments.reduce((sum, segment) => sum + segment.count, 0) !== total) throw new Error('The status bar does not add up to the number of receipt lines')
  const all = chosen === 'ALL'
  const picked = segments.find((segment) => segment.id === chosen)
  return (
    <div id="filter" className="mt-filter">
      <SegmentBar segments={segments} selected={all ? null : chosen} onSelect={(id) => onChoose((id ?? 'ALL') as Choice)} label={fill(L.barName, { total })} showMeaning={all && !narrow} />
      {picked && (
        <p className="mt-picked">
          <Stamp kind="part" value={stampOf(chosen)} plain /> <span>{picked.meaning}</span>
        </p>
      )}
      <div className="mt-shown">
        <p aria-live="polite" data-shown={shown}>
          {all ? fill(L.showingAll, { total }) : fill(L.showingSome, { n: shown, total, label: picked?.label ?? '' })}
        </p>
        {!all && (
          <button type="button" className="mt-all" onClick={() => onChoose('ALL')}>
            {t(RECEIPT.all)}
          </button>
        )}
      </div>
      {/* a phone, every line shown: the meanings fold behind a button, so the first part is not a screen away */}
      {all && narrow && (
        <>
          <button type="button" className="mt-disclose" aria-expanded={open} aria-controls="mt-meanings" onClick={() => setOpen(!open)}>
            <span>{t(L.meaningsName)}</span>
            <ChevronDown aria-hidden size={18} />
          </button>
          <dl id="mt-meanings" className="mt-meanings" aria-label={t(L.meaningsName)} hidden={!open}>
            {segments.map((segment) => (
              <div key={segment.id}>
                <dt>
                  <Stamp kind="part" value={stampOf(segment.id)} plain />
                </dt>
                <dd>{segment.meaning}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  )
}
