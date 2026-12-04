import { cadModel, cadOfFailure } from '../../data/cad'
import { Fragment } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { fmtDate } from '../../data/derive'
import type { Failure } from '../../data/failures'
import { JOURNEY } from '../../data/journey'
import { CAUSES } from '../../data/status'
import { t, type Text } from '../../data/text'
import { useLive3d } from '../../store/useSiteStore'
import { Stamp } from '../../ui'
import { fill } from './fill'
import { LABELS } from './labels'
import { partName, partOf, useJourney } from './state'

/** the word before a "by" date ("by"), taken from the data's own date pattern */
const BY = t(JOURNEY.byDate).split('{date}')[0].trim()

/** The ring that marks a part on the 3D boat, drawn small beside the part's name. */
function RingGlyph() {
  return (
    <svg className="jr-ring" viewBox="0 0 16 16" width="14" height="14" aria-hidden>
      <circle cx="8" cy="8" r="3.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="8" cy="8" r="6.9" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
    </svg>
  )
}

/**
 * One failure, as a row of the dated ledger. Its day stands in the gutter at the left (a
 * "by" day says so; a failure with no recorded day leaves the gutter empty), and the
 * version's rail carries one tick for it, in the dial's own marks: solid for the day
 * itself, hollow for a "by" day, none when there is no day.
 *
 * Closed, the row shows its title, how it ended, its cause, the part of the boat, and one
 * line: the fix, or, when the records give no fix, what happened. The chosen row is open:
 * it shows every line the records give, on a tint that runs the full width of the ledger.
 *
 * Clicking the row, or moving keyboard focus to its title, chooses it: it opens, the one
 * chosen before closes, and the ring on the 3D boat moves to the part it happened to. On
 * a phone the part's name is a button that also brings the boat into view (in Read mode
 * there is no boat to bring, so it is plain text). A row whose day is after the day on
 * the dial is dimmed (screen readers are told from which day the dial counts it); a row
 * with no recorded day is never dimmed.
 */
export function FailureRow({ failure: f }: { failure: Failure }) {
  const { chosen, choose, showOnBoat, showModel, day } = useJourney()
  const live3d = useLive3d()
  const on = chosen === f.id
  const part = partOf(f.id)
  const cads = cadOfFailure(f.id)
  const later = f.date !== null && f.date > day
  const all: { key: string; label: Text; value: Text | null }[] = [
    { key: 'tried', label: JOURNEY.lines.tried, value: f.tried },
    { key: 'happened', label: JOURNEY.lines.happened, value: f.happened },
    { key: 'fix', label: JOURNEY.lines.fix, value: f.fix },
    { key: 'rule', label: JOURNEY.lines.rule, value: f.rule },
  ]
  // closed: the one line that says how it ended
  const lines = on ? all : all.filter((line) => line.key === (f.fix ? 'fix' : 'happened'))
  const linesId = `lines-${f.id}`
  return (
    <article id={`f-${f.id}`} className="jr-row" data-on={on} data-later={later} data-live={live3d} onClick={() => choose(f.id)}>
      {f.date && <i className="jr-row__tick" data-by={f.by} data-reached={!later} aria-hidden />}
      <div className="jr-row__body">
        {f.date && (
          <div className="jr-row__date">
            {f.by && <span className="jr-row__by">{BY}</span>}
            <time dateTime={f.date}>{fmtDate(f.date)}</time>
            {later && <span className="sr-only">{fill(LABELS.fromDay, { date: fmtDate(f.date) })}</span>}
          </div>
        )}
        <div className="jr-row__head">
          <h4 className="jr-row__title">
            <button
              type="button"
              aria-pressed={on}
              aria-expanded={on}
              aria-controls={linesId}
              aria-label={fill(LABELS.choose, { title: t(f.title) })}
              onFocus={() => choose(f.id)}
              onClick={() => choose(f.id)}
            >
              {t(f.title)}
            </button>
          </h4>
          {on ? <ChevronUp size={16} aria-hidden className="jr-row__chev" /> : <ChevronDown size={16} aria-hidden className="jr-row__chev" />}
        </div>
        <div className="jr-row__outcome">
          {/* the outcome's own date is printed only when it is not the row's date, so no row says a date twice */}
          <Stamp kind="failure" value={f.stamp} date={f.stampDate && f.stampDate !== f.date ? f.stampDate : undefined} plain />
        </div>
        {(f.cause || part) && (
          <div className="jr-row__meta">
            {f.cause && <span className="jr-row__cause">{t(CAUSES[f.cause].label)}</span>}
            {part && (
              <span className="jr-row__part">
                <RingGlyph />
                {partName(part)}
              </span>
            )}
            {part && live3d && (
              <button
                type="button"
                className="jr-row__show"
                aria-label={`${t(LABELS.showPart)}: ${partName(part)}`}
                onClick={(e) => {
                  e.stopPropagation()
                  showOnBoat(f.id)
                }}
              >
                <RingGlyph />
                {partName(part)}
              </button>
            )}
          </div>
        )}
        <dl id={linesId} className="jr-lines" data-open={on}>
          {lines.map(
            (line) =>
              line.value && (
                <Fragment key={line.key}>
                  <dt>{t(line.label)}</dt>
                  <dd className={line.key === 'rule' ? 'jr-rule' : undefined}>{t(line.value)}</dd>
                </Fragment>
              ),
          )}
        </dl>
        {/* the part's own CAD file, when Eddie has supplied one: it goes on the 3D stage */}
        {on && live3d && cads.length > 0 && (
          <div className="jr-row__cads">
            <span>{t(LABELS.partIn3d)}</span>
            {cads.map((p) => (
              <button
                type="button"
                key={p.id}
                onClick={(e) => {
                  e.stopPropagation()
                  showModel(cadModel(p.id))
                }}
              >
                {t(p.name)}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
