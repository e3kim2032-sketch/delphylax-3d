import { CAUSES, CAUSE_ORDER, FAILURE_STAMPS, FAILURE_STAMP_ORDER } from '../../data/status'
import { JOURNEY } from '../../data/journey'
import { t } from '../../data/text'
import { Stamp } from '../../ui'

/** The legend: every outcome with what it means, and every cause, set as the ledger sets them. */
export function Legend() {
  return (
    <section id="legend" className="jr-legend">
      <h2 className="jr-h2">{t(JOURNEY.legend.headline)}</h2>
      <h3 className="jr-legend__sub">{t(JOURNEY.legend.stamps)}</h3>
      <dl className="jr-legend__stamps">
        {FAILURE_STAMP_ORDER.map((s) => (
          <div key={s}>
            <dt>
              <Stamp kind="failure" value={s} plain />
            </dt>
            <dd>{t(FAILURE_STAMPS[s].meaning)}</dd>
          </div>
        ))}
      </dl>
      <h3 className="jr-legend__sub">{t(JOURNEY.legend.causes)}</h3>
      <ul className="jr-legend__causes">
        {CAUSE_ORDER.map((c) => (
          <li key={c}>{t(CAUSES[c].label)}</li>
        ))}
      </ul>
    </section>
  )
}
