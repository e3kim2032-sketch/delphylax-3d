import { fmtDate } from '../../data/derive'
import type { Version } from '../../data/versions'
import { JOURNEY } from '../../data/journey'
import { t } from '../../data/text'
import { PhotoSlot } from '../../ui'
import { FailureGroups } from './FailureGroups'
import { fill } from './fill'
import { LABELS } from './labels'
import models from 'virtual:models'
import { cadOf, useJourney } from './state'

/** a date line that is a sentence ("Renamed Nov 4, 2026. Build started Nov 5.") or has no number in it ("Date not recorded") is words, not a date */
const isSentence = (label: string): boolean => /\.\s|\.$/.test(label) || !/\d/.test(label)

/**
 * One version on the timeline: its name, its dates (in the date gutter on a laptop, level
 * with the failure dates), what it was, what ended it, and the
 * ledger of its failures under it. A version with a real picture shows it; one without
 * says so in one quiet line at the end of its text (nothing is drawn to fill the gap).
 * A version that had not started on the day the dial stands on is dimmed; one with no
 * exact date came before the dial and is never dimmed. `latest` marks the newest version
 * started by that day.
 */
export function VersionCard({ version: v, latest }: { version: Version; latest: boolean }) {
  const { day, model, showModel } = useJourney()
  const cad = cadOf(v.id, models)
  const later = v.from !== null && v.from > day
  return (
    <section id={`v-${v.id}`} className="jr-version" data-kind={v.kind ?? undefined} data-later={later} data-latest={latest}>
      <div className="jr-version__head">
        <h3 className="jr-version__name">{t(v.name)}</h3>
        <div className="jr-version__when" data-kind={isSentence(t(v.dateLabel)) ? 'words' : 'date'}>
          <span>{t(v.dateLabel)}</span>
          {later && <span className="sr-only">{fill(LABELS.fromDay, { date: fmtDate(v.from as string) })}</span>}
        </div>
        <div className="jr-version__body">
          <p className="jr-version__was">{t(v.was)}</p>
          {v.endedBy && (
            <dl className="jr-ended">
              <dt>{t(JOURNEY.endedBy)}</dt>
              <dd>{t(v.endedBy)}</dd>
            </dl>
          )}
          {v.picture ? (
            <figure className="jr-photo">
              <PhotoSlot picture={v.picture} slot={JOURNEY.photoSlot} />
              {v.picture.caption && <figcaption>{t(v.picture.caption)}</figcaption>}
            </figure>
          ) : cad ? null : (
            <p className="jr-nophoto">{t(JOURNEY.photoSlot)}</p>
          )}
          {/* Eddie's own CAD file for this version, when there is one: it goes on the 3D stage */}
          {cad && (
            <button type="button" className="jr-cad" aria-pressed={model === cad} onClick={() => showModel(cad)}>
              {t(LABELS.seeIn3d)}
            </button>
          )}
        </div>
      </div>
      <FailureGroups versionId={v.id} name={v.name} />
    </section>
  )
}
