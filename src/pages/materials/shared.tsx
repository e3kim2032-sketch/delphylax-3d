import type { ReactNode } from 'react'
import { buildCost, failure, won } from '../../data/derive'
import { t } from '../../data/text'
import { PriceMark, failureAnchor, useHref } from '../../ui'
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

/**
 * A link to a failure card on the Journey page. Its text is the failure's title, or the
 * children when given. With no failure it draws only the children, or nothing.
 */
export function FailureLink({ id, children }: { id: string | null; children?: ReactNode }) {
  const href = useHref()
  if (id === null) return <>{children}</>
  return (
    <a className="link mt-tap" href={href(failureAnchor(id))}>
      {children ?? t(failure(id).title)}
    </a>
  )
}
