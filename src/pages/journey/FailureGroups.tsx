import { useId } from 'react'
import { failuresByDate } from '../../data/derive'
import { JOURNEY } from '../../data/journey'
import { t, type Text } from '../../data/text'
import { FailureRow } from './FailureRow'
import { fill } from './fill'

/**
 * The failures of one version, as a ledger: the rows with a recorded day, oldest first,
 * then the rows without. The no-date text is printed once, as that group's heading, so no
 * row repeats it and no order is claimed that is not known.
 */
export function FailureGroups({ versionId, name }: { versionId: string; name?: Text }) {
  const { dated, undated } = failuresByDate(versionId)
  const undatedId = useId()
  if (dated.length === 0 && undated.length === 0) return null
  const both = dated.length > 0 && undated.length > 0
  return (
    <div className="jr-ledger">
      {name && <div className="jr-ledger__cap">{fill(JOURNEY.brokeOn, { name: t(name) })}</div>}
      {dated.length > 0 && (
        <div className="jr-rows">
          {dated.map((f) => (
            <FailureRow key={f.id} failure={f} />
          ))}
        </div>
      )}
      {undated.length > 0 && (
        <section className="jr-undated" aria-labelledby={undatedId}>
          <div className="jr-undated__head" id={undatedId}>
            {t(JOURNEY.undatedHeading)}
          </div>
          {both && <p className="jr-undated__note">{t(JOURNEY.undatedNote)}</p>}
          <div className="jr-rows">
            {undated.map((f) => (
              <FailureRow key={f.id} failure={f} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
