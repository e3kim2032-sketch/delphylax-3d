import { ArrowRight } from 'lucide-react'
import { COST } from '../../data/robot'
import { buildCost, fmtDate, won } from '../../data/derive'
import { t } from '../../data/text'
import { PriceMark, useHref } from '../../ui'
import './sections.css'

/**
 * Cost: one very large line on a band across the whole window, under a clear view of the
 * boat. The build total with its ESTIMATE mark right after it, the rest of the sentence,
 * the note on that number, and two text links: the receipt and the money block.
 */
export function Cost() {
  const href = useHref()
  const cost = buildCost()
  // "One robot: {total} won." : the number itself is the one coral part of the line
  const [before, after = ''] = t(COST.headline).split('{total}')
  return (
    <section id="cost" className="rb-cost">
      <div className="rb-cost__band">
        <div className="rb-cost__in">
          <h2>
            <span className="rb-cost__total">
              {before}
              <span className="text-gradient whitespace-nowrap">{won(cost.won)}</span>
              {after} <PriceMark kind={cost.kind} long />
            </span>
            <span className="rb-cost__rest">{t(COST.headlineRest)}</span>
          </h2>
          <div className="rb-cost__foot">
            <p>{t(COST.note).replace('{date}', fmtDate(cost.date))}</p>
            <ul>
              <li>
                <a className="link" href={href('materials/')}>
                  {t(COST.receiptLink)} <ArrowRight size={16} aria-hidden />
                </a>
              </li>
              <li>
                <a className="link" href={href('materials/#money')}>
                  {t(COST.moneyLink)}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
