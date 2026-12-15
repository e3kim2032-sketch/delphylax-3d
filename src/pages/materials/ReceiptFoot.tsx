import { PLANNING_ESTIMATE } from '../../data/materials'
import { RECEIPT } from '../../data/receipt'
import { t } from '../../data/text'
import { useHref } from '../../ui'

/** The small print at the foot of the page: a link to our cost notes. (The site's footer carries the end mark.) */
export function ReceiptFoot() {
  const href = useHref()
  return (
    <p className="fine mt-foot">
      {t(RECEIPT.foot.lead)}{' '}
      <a className="link mt-tap" href={href(PLANNING_ESTIMATE.costNotesHref)}>
        {t(RECEIPT.foot.costNotes)}
      </a>
    </p>
  )
}
