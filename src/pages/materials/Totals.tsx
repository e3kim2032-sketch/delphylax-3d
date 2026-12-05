import { buildCost, costToLearn, fmtDate, onRobotSoFar, won } from '../../data/derive'
import { MATERIALS, PLANNING_ESTIMATE, PRINTED } from '../../data/materials'
import { MONEY } from '../../data/money'
import { RECEIPT } from '../../data/receipt'
import type { PartStatus } from '../../data/status'
import { t } from '../../data/text'
import { PriceMark, Stamp } from '../../ui'
import { fill, usd } from './format'
import { L } from './labels'
import { FailureLink } from './shared'

/** The receipt lines counted in "what it cost us to learn", each with its name, where it is now and its failure. */
function learnedLines(ids: string[]): { id: string; name: string; status: PartStatus | null; failureId: string | null }[] {
  return ids.flatMap((id) => {
    const part = MATERIALS.find((m) => m.id === id)
    if (part) return [{ id, name: t(part.name), status: part.status, failureId: part.failureId }]
    const print = PRINTED.find((p) => p.id === id)
    if (print) return [{ id, name: t(print.parts), status: print.status, failureId: print.failureId }]
    return []
  })
}

/**
 * What one robot costs: the two parts of the planning estimate set out as a sum the
 * reader can check, the total, and the lines confirmed on the robot so far. All estimates.
 */
function RobotCost() {
  const cost = buildCost()
  const onRobot = onRobotSoFar()
  // the page prints "parts + printing = total": never print a sum that does not add up
  if (PLANNING_ESTIMATE.partsWon + PLANNING_ESTIMATE.printingWon !== cost.won) throw new Error('The planning estimate does not add up: parts + printing ≠ total')
  return (
    <article className="card card-pad mt-cost">
      <h2 className="mt-card-title">{t(RECEIPT.totals.robot)}</h2>
      <dl className="mt-sum">
        <div>
          <dt>{t(RECEIPT.totals.parts)}</dt>
          <dd>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(PLANNING_ESTIMATE.partsWon) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={cost.linesKind} />
            </span>
          </dd>
        </div>
        <div>
          <dt>{t(RECEIPT.totals.printing)}</dt>
          <dd>
            <span className="mt-sum__sign">{t(L.plus)}</span>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(PLANNING_ESTIMATE.printingWon) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={cost.linesKind} />
            </span>
          </dd>
        </div>
        <div className="mt-sum__total">
          <dt>{t(MONEY.compare.ours)}</dt>
          <dd>
            <span className="mt-sum__sign">{t(L.equals)}</span>
            <span className="mt-sum__n">{fill(L.wonAmount, { won: won(cost.won) })}</span>
            <span className="mt-sum__mark">
              <PriceMark kind={cost.kind} long />
            </span>
            <span className="mt-sum__usd">{fill(L.aboutUsd, { usd: usd(cost.usd) })}</span>
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-base leading-relaxed text-[#aab8c2]">{fill(RECEIPT.totals.rate, { rate: won(PLANNING_ESTIMATE.usdRate) })}</p>
      {cost.recounting && <p className="mt-2 text-base leading-relaxed text-[#d7dde3]">{fill(RECEIPT.totals.recounting, { date: fmtDate(cost.date) })}</p>}

      <div className="mt-cost__so-far">
        <h3 className="font-display text-lg font-bold leading-snug text-[#f3ede1]">{t(RECEIPT.totals.soFar)}</h3>
        <p className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="font-mono text-lg text-[#eef3f6]">{fill(L.wonAmount, { won: won(onRobot.won) })}</span>
          <PriceMark kind={onRobot.kind} long />
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-base text-[#c3ced6]">
          <li>{fill(L.countLine, { label: t(RECEIPT.totals.soFarLines), n: onRobot.lines })}</li>
          <li>{fill(L.countLine, { label: t(RECEIPT.totals.soFarNoPrice), n: onRobot.noPrice })}</li>
        </ul>
      </div>
    </article>
  )
}

/**
 * What it cost us to learn: a count of receipt lines, not money, then the lines as a plain
 * ruled list on the page's ground, each with where it is now and a link to its failure.
 */
function Learned() {
  const learn = costToLearn()
  return (
    <article className="mt-learned">
      <h2 className="mt-card-title">{t(RECEIPT.totals.learn)}</h2>
      <p className="mt-learned__count">{fill(RECEIPT.totals.learnCount, { n: learn.lines })}</p>
      {!learn.hasRealPrices && <p className="mt-learned__note">{t(RECEIPT.totals.learnWhy)}</p>}
      <ul>
        {learnedLines(learn.ids).map((line) => (
          <li key={line.id}>
            <span className="mt-learned__name">{line.name}</span>
            <Stamp kind="part" value={line.status} size="small" plain />
            <span className="mt-learned__why">
              <FailureLink id={line.failureId} />
            </span>
          </li>
        ))}
      </ul>
    </article>
  )
}

/** The totals: the cost card, the section's one framed element, and beside it (under it on a phone) the plain list. */
export function Totals() {
  return (
    <section id="totals" className="sec mt-totals">
      <RobotCost />
      <Learned />
    </section>
  )
}
