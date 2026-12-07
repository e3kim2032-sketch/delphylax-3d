import { useEffect, useRef } from 'react'
import { EXPERIMENTS, type ResultClass } from '../../sim'
import { resultTone } from './format'

export interface ListStatus {
  result: ResultClass | null
  modified: boolean
}

/** The 15 experiments. A badge shows the result of the latest finished run with the current seed and assumptions. */
export function ExperimentList({ selectedId, status, onSelect }: { selectedId: string; status: Record<string, ListStatus>; onSelect: (id: string) => void }) {
  const listRef = useRef<HTMLOListElement>(null)
  // on narrow screens the list is a sideways strip: keep the selected experiment in view
  useEffect(() => {
    const ol = listRef.current
    const btn = ol?.querySelector<HTMLElement>('button.on')
    if (!ol || !btn || ol.scrollWidth <= ol.clientWidth) return
    const o = ol.getBoundingClientRect()
    const b = btn.getBoundingClientRect()
    if (b.left < o.left || b.right > o.right) ol.scrollLeft += b.left - o.left - 8
  }, [selectedId])
  return (
    <nav className="panel sim-list" aria-label="Experiments">
      <h2 className="panel__title">Test laboratory</h2>
      <ol ref={listRef}>
        {EXPERIMENTS.map((e) => {
          const st = status[e.id]
          return (
            <li key={e.id}>
              <button type="button" aria-current={e.id === selectedId ? 'true' : undefined} className={e.id === selectedId ? 'on' : ''} onClick={() => onSelect(e.id)}>
                <span className="sim-list__n mono">{String(e.n).padStart(2, '0')}</span>
                <span className="sim-list__name">
                  {e.name}
                  {st?.modified ? <small> modified</small> : null}
                </span>
                {st?.result ? <span className={`badge ${resultTone(st.result)}`}>{st.result}</span> : <span className="badge none">not run</span>}
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
