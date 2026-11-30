import { buildCost, emilyRatio, fmtDate, revenue, won } from '../../data/derive'
import { MONEY } from '../../data/money'
import { t } from '../../data/text'
import { PriceMark, SourceLinks } from '../../ui'
import { fill, usd } from './format'
import { L } from './labels'
import { BuildCost } from './shared'

/** EMILY's price with its own mark: a price someone else published, never one of our estimates. */
function Published() {
  const { emily } = MONEY.compare
  return (
    <>
      <span className="mt-published">{t(emily.mark)}</span> <SourceLinks sources={[emily.source]} />
    </>
  )
}

/**
 * The focal point of the block: our build cost and EMILY's published price as two bars
 * on one scale, the full width of the page, stacked with one left edge. EMILY's bar is
 * the whole width; ours is its share of that. Above the bars each has its line: name,
 * number and mark, led by a square in its bar's colour. Then the ratio in words, the
 * division the reader can check, and the caveat.
 */
function CostCompare() {
  const { label, ours, emily, ratio, caveat } = MONEY.compare
  const cost = buildCost()
  // both bars on the same scale: EMILY's price is 100% of the width
  const share = (cost.usd / emily.usd) * 100
  return (
    <section className="mt-compare">
      <h3 className="mt-band-title">{t(label)}</h3>
      <div className="mt-scale">
        <div className="mt-scale__row">
          <h4 className="mt-scale__name">
            <i className="mt-swatch mt-bar--ours" aria-hidden />
            {t(ours)}
          </h4>
          <p className="mt-scale__figure">
            <span className="mt-figure">{fill(L.aboutUsd, { usd: usd(cost.usd) })}</span>
            <span className="mt-scale__won">{fill(L.wonAmount, { won: won(cost.won) })}</span>
            <PriceMark kind={cost.kind} long />
          </p>
        </div>
        <div className="mt-scale__row">
          <h4 className="mt-scale__name">
            <i className="mt-swatch mt-bar--theirs" aria-hidden />
            {t(emily.name)}
          </h4>
          <p className="mt-scale__figure">
            <span className="mt-figure">{fill(L.aboutUsd, { usd: usd(emily.usd) })}</span>
            <Published />
          </p>
        </div>
        {/* the two bars together, one left edge, so the eye compares their lengths */}
        <div className="mt-bars" aria-hidden>
          <div className="mt-bar">
            <i className="mt-bar--ours" style={{ width: `${share}%` }} data-share={share} />
          </div>
          <div className="mt-bar">
            <i className="mt-bar--theirs" style={{ width: '100%' }} />
          </div>
        </div>
      </div>
      <div className="mt-ratio">
        <p className="mt-ratio__words">
          <span>{fill(ratio, { n: emilyRatio() })}</span>
          <PriceMark kind={cost.kind} long />
        </p>
        {/* the division the reader can check, from the two dollar figures printed above it */}
        <p className="mt-ratio__sum" data-division>
          {fill(L.division, { a: usd(emily.usd), b: usd(cost.usd), n: emilyRatio() })}
        </p>
        <p className="mt-ratio__caveat">{t(caveat)}</p>
      </div>
    </section>
  )
}

/** Delphylax, EMILY and a tethered ROV, in words, as a plain ruled table: what each is, how it gets in the water, what it costs. */
function Rivals() {
  const { label, columns, rows } = MONEY.rivals
  const { emily } = MONEY.compare
  return (
    <section className="mt-band">
      <h3 className="mt-band-title">{t(label)}</h3>
      <table className="data-table mt-rivals">
        <thead>
          <tr>
            <th scope="col">{t(columns.name)}</th>
            <th scope="col">{t(columns.what)}</th>
            <th scope="col">{t(columns.water)}</th>
            <th scope="col">{t(columns.cost)}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{t(row.name)}</th>
              <td data-label={t(columns.what)}>{t(row.what)}</td>
              <td data-label={t(columns.water)}>{t(row.water)}</td>
              <td data-label={t(columns.cost)}>
                {row.id === 'delphylax' && <BuildCost />}
                {row.id === 'emily' && (
                  <>
                    <span className="mr-2 font-mono">{fill(L.aboutUsd, { usd: usd(emily.usd) })}</span>
                    <Published />
                  </>
                )}
                {row.cost && t(row.cost)} {row.source && <SourceLinks sources={[row.source]} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

/** The three revenue ideas as three ruled rows: the idea, its price with the ESTIMATE mark and unit, how the price was worked out, what it is. */
function Revenue() {
  const { label, note } = MONEY.revenue
  return (
    <section className="mt-band">
      <div className="mt-band-head">
        <h3 className="mt-band-title">{t(label)}</h3>
        <p className="mt-band-note">{t(note)}</p>
      </div>
      <ul className="mt-ideas">
        {revenue().map((idea) => (
          <li key={idea.id}>
            <h4 className="mt-idea__title">{t(idea.title)}</h4>
            <p className="mt-idea__price">
              <span className="mt-idea__usd">{fill(L.aboutUsd, { usd: usd(idea.usd) })}</span>
              <PriceMark kind={idea.kind} long />
              <span className="mt-idea__unit">{t(idea.unit)}</span>
            </p>
            <p className="mt-idea__basis">{t(idea.basis)}</p>
            <p className="mt-idea__body">{t(idea.body)}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

/**
 * The money block, on the page's own ground with hairlines between its three parts, each
 * a different shape: the cost comparison as two bars on one scale, what else exists as a
 * ruled table, the revenue estimates as three ruled rows. One line of SDG targets under it.
 */
export function MoneyBlock() {
  const { lead, targets } = MONEY.sdgs
  return (
    <section id="money" className="sec">
      <div className="flex flex-col gap-x-12 gap-y-4 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="sec-title mt-money-title">{t(MONEY.headline)}</h2>
        <p className="text-base leading-relaxed text-[#c3ced6] lg:max-w-[38ch] lg:pb-1.5">{fill(MONEY.basis, { date: fmtDate(buildCost().date) })}</p>
      </div>
      <CostCompare />
      <Rivals />
      <Revenue />
      <p className="fine mt-sdg">
        {t(lead)}{' '}
        {targets.map((target, i) => (
          <span key={target.href}>
            {i > 0 && t(L.listSeparator)}
            <a className="link mt-tap" href={target.href} target="_blank" rel="noopener noreferrer">
              {target.label}
            </a>
          </span>
        ))}
      </p>
    </section>
  )
}
