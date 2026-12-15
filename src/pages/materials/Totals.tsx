import { buildCost, won } from '../../data/derive'
import { PLANNING_ESTIMATE } from '../../data/materials'
import { MONEY } from '../../data/money'
import { RECEIPT } from '../../data/receipt'
import { t } from '../../data/text'
import { PriceMark } from '../../ui'
import { fill, usd } from './format'
import { L } from './labels'
import { paidForList } from './lines'

/** What one robot costs: our estimate, in won and dollars, with its mark. */
function RobotCost() {
  const cost = buildCost()
  return (
    <article className="card card-pad mt-cost">
      <h2 className="mt-card-title">{t(RECEIPT.totals.robot)}</h2>
      <dl className="mt-sum">
        <div className="mt-sum__total">
          <dt>{t(MONEY.compare.ours)}</dt>
          <dd>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(cost.won) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={cost.kind} long />
            </span>
            <span className="mt-sum__usd">{fill(L.aboutUsd, { usd: usd(cost.usd) })}</span>
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-base leading-relaxed text-[#aab8c2]">{fill(RECEIPT.totals.rate, { rate: won(PLANNING_ESTIMATE.usdRate) })}</p>
    </article>
  )
}

/** What we paid for the parts on the list above: a sum the reader can check, every amount marked Paid. */
function Paid() {
  const paid = paidForList()
  return (
    <article className="mt-learned">
      <h2 className="mt-card-title">{t(RECEIPT.totals.paid)}</h2>
      <dl className="mt-sum">
        <div>
          <dt>{t(RECEIPT.totals.parts)}</dt>
          <dd>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(paid.parts) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={paid.kind} />
            </span>
          </dd>
        </div>
        <div>
          <dt>{t(RECEIPT.totals.printing)}</dt>
          <dd>
            <span className="mt-sum__sign">{t(L.plus)}</span>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(paid.printing) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={paid.kind} />
            </span>
          </dd>
        </div>
        <div className="mt-sum__total">
          <dt>{t(RECEIPT.totals.paidTotal)}</dt>
          <dd>
            <span className="mt-sum__sign">{t(L.equals)}</span>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(paid.parts + paid.printing) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={paid.kind} long />
            </span>
          </dd>
        </div>
      </dl>
      {paid.noPrice > 0 && <p className="mt-learned__note">{fill(RECEIPT.totals.paidNoPrice, { n: paid.noPrice, label: t(RECEIPT.noPrice) })}</p>}
    </article>
  )
}

/** The totals: our estimate for one robot, the section's one framed element, and beside it (under it on a phone) what we paid. */
export function Totals() {
  return (
    <section id="totals" className="sec mt-totals">
      <RobotCost />
      <Paid />
    </section>
  )
}
