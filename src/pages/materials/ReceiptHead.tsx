import { buildCost, won } from '../../data/derive'
import { RECEIPT } from '../../data/receipt'
import { t } from '../../data/text'
import { PriceMark, useHref } from '../../ui'
import { fill, usd } from './format'
import { L } from './labels'

/** What one robot costs, on the first screen: the total with its mark, the dollar figure, and a jump to the sum. */
function TotalCard() {
  const href = useHref()
  const cost = buildCost()
  return (
    <div className="card mt-head__total">
      <p className="label">{t(RECEIPT.totals.robot)}</p>
      <p className="mt-head__figure">
        <span>{fill(L.wonAmount, { won: won(cost.won) })}</span>
        <PriceMark kind={cost.kind} long />
      </p>
      <p className="mt-head__usd">
        <span className="font-mono">{fill(L.aboutUsd, { usd: usd(cost.usd) })}</span>
        <a className="link mt-tap" href={href('materials/#totals')}>
          {t(RECEIPT.toTotals)}
        </a>
      </p>
    </div>
  )
}

/** The top of the page: the headline, one sentence, and what one robot costs. The status bar comes straight after it. */
export function ReceiptHead() {
  // the last word of the headline carries the site's one accent colour
  const words = t(RECEIPT.headline).split(' ')
  const last = words.pop()
  return (
    <header className="mt-head">
      <div className="mt-head__title">
        <h1 className="page-title">
          {words.join(' ')} <em>{last}</em>
        </h1>
        <p className="page-lead">{t(RECEIPT.intro)}</p>
      </div>
      <TotalCard />
    </header>
  )
}
