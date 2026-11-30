import { LOOP } from '../../data/team'
import { failure, fmtDate } from '../../data/derive'
import { t } from '../../data/text'
import { CauseTag, ClaimStamp } from '../../ui'
import { FailureLink } from './links'

/**
 * How the line between two steps is drawn. The loop is always the same five beats (we
 * tried, it failed, we found why, we changed it, second try), so the line can tell the
 * story too: it breaks up after the failure, and it turns coral from the change onwards.
 */
function lineOf(i: number, count: number): 'plain' | 'lost' | 'changed' {
  if (i === 1) return 'lost'
  if (i >= count - 2) return 'changed'
  return 'plain'
}

/** The step where the cause is named: the third beat, "we found why". It carries the failure's own cause tag. */
const FOUND_WHY = 2

/**
 * How we work: one real loop from this project, the heat camera, as five steps on one
 * line, read top to bottom. The last step is the result, set large, with its proof stamp
 * and the link to the failure on Journey under it; it is not a card. On a laptop the
 * headline stays in view beside the steps.
 */
export function Loop() {
  const count = LOOP.steps.length
  const cause = failure(LOOP.failureId).cause
  return (
    <section id="loop" className="sec grid gap-x-16 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <h2 className="sec-title lg:sticky lg:top-[120px]">{t(LOOP.headline)}</h2>
      </div>

      <ol className="tm-loop lg:col-span-7 lg:pt-2">
        {LOOP.steps.map((step, i) => {
          const last = i === count - 1
          return (
            <li className="tm-step" data-line={lineOf(i, count)} data-last={last || undefined} key={t(step.label)}>
              <div className="tm-step__head">
                <h3 className="label tm-step__label">{t(step.label)}</h3>
                {step.date && (
                  <time className="font-mono text-sm text-[#c3ced6]" dateTime={step.date}>
                    {fmtDate(step.date)}
                  </time>
                )}
                {i === FOUND_WHY && <CauseTag cause={cause} />}
              </div>
              {last ? (
                <>
                  <p className="tm-result">{t(step.text)}</p>
                  <div className="mt-5">
                    <ClaimStamp id={LOOP.resultClaimId} />
                  </div>
                  <FailureLink id={LOOP.failureId} className="mt-2" />
                </>
              ) : (
                <p className="mt-0.5 text-lg leading-relaxed text-[#eef3f6]">{t(step.text)}</p>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
