import { useId, type CSSProperties } from 'react'
import { DIAL, addDays, daysBetween, dialFailures, fmtDate, onDay } from '../../data/derive'
import { JOURNEY } from '../../data/journey'
import { t } from '../../data/text'
import { fill } from './fill'
import { LABELS } from './labels'

/**
 * The build dial: one slider over the days of the build. Every mark on it is a failure
 * with a day in the build records (a solid mark for the day itself, a hollow one for a
 * "by" day). A failure with no recorded day is never on it; the line under the dial says
 * how many those are.
 */

/** the marks, stacked when several failures share a day: exact days first, then the "by" days */
function marks() {
  const perDay = new Map<number, number>()
  return [...dialFailures().placed]
    .sort((a, b) => (a.date as string).localeCompare(b.date as string) || Number(a.by) - Number(b.by))
    .map((f) => {
      const i = daysBetween(DIAL.start, f.date as string)
      const level = perDay.get(i) ?? 0
      perDay.set(i, level + 1)
      return { id: f.id, i, level, by: f.by }
    })
}
const MARKS = marks()

export function Dial({ index, onChange }: { index: number; onChange: (i: number) => void }) {
  const day = addDays(DIAL.start, index)
  const now = onDay(day)
  const headId = useId()
  const p = DIAL.days ? index / DIAL.days : 1
  const names = now.alive.map((v) => t(v.name)).join(', ')
  return (
    <section id="dial" className="jr-dial" aria-labelledby={headId}>
      <div className="flex items-center justify-between gap-3">
        <h2 id={headId} className="jr-dial__title">
          {t(JOURNEY.dial.headline)}
        </h2>
        <button type="button" className="btn-secondary btn-sm jr-today" onClick={() => onChange(DIAL.days)} disabled={index === DIAL.days}>
          {t(JOURNEY.dial.today)}
        </button>
      </div>

      <div className="jr-readout" aria-live="polite">
        <p className="jr-readout__day">{fmtDate(day)}</p>
        <p className="jr-readout__line">
          {now.latest ? <b>{t(now.latest.name)}</b> : <span>{t(JOURNEY.dial.between)}</span>}
          <span>{fill(JOURNEY.dial.happened, { n: String(now.happened.length), of: String(now.of) })}</span>
        </p>
        {now.alive.length > 1 && (
          <p className="jr-readout__alive">
            <span className="jr-small">{t(JOURNEY.dial.alive)}</span> {names}
          </p>
        )}
      </div>

      <div className="jr-track" style={{ '--p': p } as CSSProperties}>
        <div className="jr-track__marks" aria-hidden>
          {MARKS.map((m) => (
            <i
              key={m.id}
              className="jr-mark"
              data-by={m.by}
              data-on={m.i <= index}
              style={{ '--x': DIAL.days ? m.i / DIAL.days : 1, '--level': m.level } as CSSProperties}
            />
          ))}
        </div>
        <div className="jr-track__line" aria-hidden>
          <i />
        </div>
        <input
          type="range"
          className="jr-range"
          min={0}
          max={DIAL.days}
          step={1}
          value={index}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={t(JOURNEY.dial.slider)}
          aria-valuetext={fmtDate(day)}
        />
      </div>
      <div className="jr-ends">
        <time dateTime={DIAL.start} aria-label={`${t(LABELS.dialStart)}: ${fmtDate(DIAL.start)}`}>
          {fmtDate(DIAL.start)}
        </time>
        <time dateTime={DIAL.end} aria-label={`${t(LABELS.dialEnd)}: ${fmtDate(DIAL.end)}`}>
          {fmtDate(DIAL.end)}
        </time>
      </div>

      <div className="jr-key">
        <span className="jr-small">{t(LABELS.key)}</span>
        <span className="jr-key__item">
          <i className="jr-mark jr-mark--key" data-by={false} data-on aria-hidden />
          {t(JOURNEY.dial.tickExact)}
        </span>
        <span className="jr-key__item">
          <i className="jr-mark jr-mark--key" data-by data-on aria-hidden />
          {t(JOURNEY.dial.tickBy)}
        </span>
      </div>
      <p className="jr-leftout">{fill(JOURNEY.dial.leftOut, { n: String(now.leftOut) })}</p>
    </section>
  )
}
