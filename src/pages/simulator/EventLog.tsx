import { useState } from 'react'
import type { SimEvent } from '../../sim'
import { fmt } from './format'

/** Events up to the playback time, newest first. Click one to jump to it. */
export function EventLog({ events, t, onSeek }: { events: SimEvent[] | null; t: number; onSeek: (t: number) => void }) {
  const [all, setAll] = useState(false)
  const shown = (events ?? []).filter((e) => e.t <= t + 1e-6 && (all || e.kind !== 'heat-candidate')).reverse()
  return (
    <section className="panel sim-log" aria-label="Event log">
      <div className="panel__head">
        <h2 className="panel__title">Event log</h2>
        <label className="sim-check">
          <input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Show heat candidates
        </label>
      </div>
      {!events ? (
        <p className="sim-empty">Nothing yet. Events appear here as the run plays.</p>
      ) : shown.length === 0 ? (
        <p className="sim-empty">No events up to {fmt(t, 1)} s.</p>
      ) : (
        <ol className="sim-log__list">
          {shown.map((e, i) => (
            <li key={`${e.t}-${e.kind}-${i}`} className={e.severity}>
              <button type="button" onClick={() => onSeek(e.t)}>
                <span className="sim-log__t">{fmt(e.t, 1)} s</span>
                <span className="sim-log__msg">{e.message}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
