import { RECEIPT } from '../../data/receipt'
import { PRICE_KINDS, PRICE_KIND_ORDER } from '../../data/status'
import { t } from '../../data/text'
import { PriceMark } from '../../ui'
import { fill } from './format'
import { L } from './labels'

/**
 * The price notes, folded beside the receipt: the two price
 * marks, and how a price on a line is to be read. Plain text in two columns on a laptop;
 * "est." and "paid" keep the measuring face.
 */
export function PriceKey() {
  return (
    <div className="mt-pricekey" role="group" aria-labelledby="mt-key">
      <div className="mt-key-head">
        <h3 id="mt-key" className="label">
          {t(RECEIPT.marksLabel)}
        </h3>
      </div>
      <div className="mt-key-body">
        <div>
          <dl className="mt-key">
            {PRICE_KIND_ORDER.map((kind) => (
              <div key={kind}>
                <dt>
                  <PriceMark kind={kind} />
                </dt>
                <dd>
                  <b>{t(PRICE_KINDS[kind].label)}</b> {t(PRICE_KINDS[kind].meaning)}
                </dd>
              </div>
            ))}
          </dl>
          <p>
            {t(RECEIPT.lineTotal)} {fill(L.noPriceLegend, { label: t(RECEIPT.noPrice) })} {t(RECEIPT.currency)}
          </p>
        </div>
        <p>{t(RECEIPT.noReceipts)}</p>
      </div>
    </div>
  )
}
