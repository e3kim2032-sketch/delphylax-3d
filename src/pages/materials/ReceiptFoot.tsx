import { fmtDay } from '../../data/derive'
import { PLANNING_ESTIMATE } from '../../data/materials'
import { RECEIPT } from '../../data/receipt'
import { t } from '../../data/text'
import { useHref } from '../../ui'
import { fill } from './format'

/** The small print at the foot of the page: a link to the planning estimate. (The site's footer carries the end mark.) */
export function ReceiptFoot() {
  const href = useHref()
  return (
    <p className="fine mt-foot">
      {t(RECEIPT.foot.lead)}{' '}
      <a className="link mt-tap" href={href(PLANNING_ESTIMATE.costNotesHref)}>
        {fill(RECEIPT.foot.costNotes, { day: fmtDay(PLANNING_ESTIMATE.date) })}
      </a>
    </p>
  )
}
