import { Fragment } from 'react'
import { onDay } from '../../data/derive'
import { FLOODSCOUT_END, VERSIONS } from '../../data/versions'
import { JOURNEY } from '../../data/journey'
import { t } from '../../data/text'
import { FailureGroups } from './FailureGroups'
import { VersionCard } from './VersionCard'
import { useJourney } from './state'

/** The timeline: every version, oldest first, on a rail down the left, each with its failure cards under it. */
export function Timeline() {
  const { day } = useJourney()
  const latest = onDay(day).latest
  return (
    <section id="timeline" className="jr-timeline">
      <h2 className="jr-h2">{t(JOURNEY.timelineHeadline)}</h2>
      <div className="jr-rail">
        {VERSIONS.map((v) => (
          <Fragment key={v.id}>
            <VersionCard version={v} latest={latest?.id === v.id} />
            {v.id === FLOODSCOUT_END.after && <FloodscoutEnd />}
          </Fragment>
        ))}
      </div>
    </section>
  )
}

/** Why the Floodscout line ended, with the failure card that belongs to it under it. */
function FloodscoutEnd() {
  return (
    <section className="jr-version jr-end" aria-labelledby={FLOODSCOUT_END.id}>
      <h3 id={FLOODSCOUT_END.id} className="jr-end__title">
        {t(FLOODSCOUT_END.headline)}
      </h3>
      <p className="jr-version__was">{t(FLOODSCOUT_END.text)}</p>
      <FailureGroups versionId={FLOODSCOUT_END.id} />
    </section>
  )
}
