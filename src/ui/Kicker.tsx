import type { ReactNode } from 'react'

/** The small numbered tag above a section headline: "02 — The problem". */
export function Kicker({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <div className="kicker">
      {index && <b>{index}</b>}
      <i aria-hidden />
      <span>{children}</span>
    </div>
  )
}
