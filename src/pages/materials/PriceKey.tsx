import { AS_OF, AS_OF_LABEL } from '../../data/derive'
import { RECEIPT } from '../../data/receipt'
import { PRICE_KINDS, PRICE_KIND_ORDER } from '../../data/status'
import { t } from '../../data/text'
import { PriceMark } from '../../ui'
import { fill } from './format'
import { L } from './labels'

/**
 * The price notes, read after the status bar and before the first line: the two price
 * marks, and how a price on a line is to be read. Plain text in two columns on a laptop;
 * "est." and "rcpt." keep the measuring face.
 */
export function PriceKey() {
  // "As of {date}": the sentence stays one text, cut at its date
  const [before, after = ''] = t(RECEIPT.asOf).split('{date}')
  return (
    <div className="mt-pricekey" role="group" aria-labelledby="mt-key">
      <div className="mt-key-head">
        <h3 id="mt-key" className="label">
          {t(RECEIPT.marksLabel)}
        </h3>
        {/* the words are plain; the date keeps the measuring face. Hidden where the header already shows the facts date. */}
        <span className="label mt-key-asof">
          {before}
          <time dateTime={AS_OF}>{AS_OF_LABEL}</time>
          {after}
        </span>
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
