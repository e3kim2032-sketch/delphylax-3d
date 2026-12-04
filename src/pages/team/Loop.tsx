import { LOOP } from '../../data/team'
import { failure, fmtDate } from '../../data/derive'
import { t } from '../../data/text'
import { CauseTag, ClaimStamp } from '../../ui'
import { FailureLink } from './links'

/** the step where the cause was found carries the failure's cause tag */
const FOUND_WHY = 2

/**
 * How we work: one real loop from this project, the heat camera, as five steps in order.
 * On a wide screen the section stays on screen and the steps slide across as the page
 * scrolls (src/motion/engine.ts); on a phone, and with reduced motion, they are a list.
 * The steps are numbered because they are a sequence.
 */
export function Loop() {
  const count = LOOP.steps.length
  const cause = failure(LOOP.failureId).cause
  return (
    <section id="loop" className="tm-loop" data-ground="navy" data-hscroll>
      <div className="tm-loop__pin">
        <h2 className="tm-say tm-loop__title">{t(LOOP.headline)}</h2>
        <ol className="tm-loop__track" data-hscroll-track>
          {LOOP.steps.map((step, i) => {
            const last = i === count - 1
            return (
              <li className="tm-step" data-last={last || undefined} key={t(step.label)}>
                <span className="tm-step__n" aria-hidden>
                  {i + 1}
                </span>
                <h3 className="tm-step__label">{t(step.label)}</h3>
                <p className="tm-step__text">{t(step.text)}</p>
                <div className="tm-step__meta">
                  {step.date && <time dateTime={step.date}>{fmtDate(step.date)}</time>}
                  {i === FOUND_WHY && <CauseTag cause={cause} />}
                  {last && <ClaimStamp id={LOOP.resultClaimId} />}
                </div>
                {last && <FailureLink id={LOOP.failureId} />}
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
