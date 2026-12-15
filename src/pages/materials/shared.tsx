import { buildCost, won } from '../../data/derive'
import { PriceMark } from '../../ui'
import { fill, usd } from './format'
import { L } from './labels'

/** What one robot costs, in won and in dollars, always with its mark. */
export function BuildCost() {
  const cost = buildCost()
  return (
    <>
      <span className="mr-2 font-mono">{fill(L.wonAndUsd, { won: won(cost.won), usd: usd(cost.usd) })}</span>
      <PriceMark kind={cost.kind} long />
    </>
  )
}
