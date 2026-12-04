import { useEffect, useRef, useState } from 'react'
import { POD } from '../../data/robot'
import { SITE } from '../../data/site'
import { claim, fmtDate } from '../../data/derive'
import { t } from '../../data/text'
import { ClaimStamp, Mark, Stamp, useHref, Fold } from '../../ui'
import { SectionShell, SimTag } from '../../components/ui/primitives'
import { useSiteStore, useLive3d } from '../../store/useSiteStore'
import { SectionHead } from './SectionHead'
import { LABELS } from './labels'
import './sections.css'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** the date most of the plan's lines carry (the later one when two are as common): it is printed once, for the list */
function commonDate(dates: string[]): string {
  const seen = new Map<string, number>()
  for (const d of dates) seen.set(d, (seen.get(d) ?? 0) + 1)
  return [...seen].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0][0]
}

/**
 * The Pod, told as one column of text down the left of the scene: what firefighters told
 * the team, the plan for the Pod line by line with what each line's claim is stamped, and
 * what exists today. The 3D scene beside the words shows the real Pod model turning
 * slowly, then acts the plan out: the Pod drops into the water and the boat moves away.
 *
 * That is an animation of a plan, so its control is the one framed thing in the section
 * and carries the SIMULATION label and the stamp and evidence of the animation's own
 * claim. In Read mode a still picture of the Pod's CAD model stands in, and there is no
 * animation to control.
 */
export function Pod() {
  const href = useHref()
  const live3d = useLive3d()
  const section = useSiteStore((s) => s.section)
  const podDropAt = useSiteStore((s) => s.podDropAt)
  const dropPod = useSiteStore((s) => s.dropPod)
  const resetPod = useSiteStore((s) => s.resetPod)
  const dropped = podDropAt !== null
  const animation = claim(POD.animationClaimId)
  const planDate = commonDate(POD.plan.map((line) => claim(line.claimId).date))

  // the Pod turns slowly on show first; the drop then plays once by itself (never with reduced motion)
  useEffect(() => {
    if (!live3d || section !== 'pod' || prefersReducedMotion()) return
    const id = window.setTimeout(() => {
      if (useSiteStore.getState().podDropAt === null) dropPod()
    }, 4200)
    return () => window.clearTimeout(id)
  }, [live3d, section, dropPod])

  // each line of the plan lights up as the scene acts it out: line 1 at the drop, then 2, then all three
  const [shown, setShown] = useState<{ at: number | null; step: number }>({ at: null, step: 0 })
  useEffect(() => {
    if (podDropAt === null || prefersReducedMotion()) return
    const a = window.setTimeout(() => setShown({ at: podDropAt, step: 2 }), 950)
    const b = window.setTimeout(() => setShown({ at: podDropAt, step: 3 }), 2100)
    return () => {
      window.clearTimeout(a)
      window.clearTimeout(b)
    }
  }, [podDropAt])
  const lit = podDropAt === null ? 0 : prefersReducedMotion() ? 3 : shown.at === podDropAt ? shown.step : 1

  // replay: the Pod goes back on the deck at once, then drops again
  const again = useRef(0)
  useEffect(() => () => window.clearTimeout(again.current), [])
  const drop = () => {
    window.clearTimeout(again.current)
    dropPod()
  }
  const replay = () => {
    window.clearTimeout(again.current)
    resetPod()
    again.current = window.setTimeout(dropPod, 2600)
  }

  return (
    <SectionShell id="pod">
      <div className="rb-pod rb-ground pointer-events-auto w-full max-w-[36rem]">
        <SectionHead text={t(POD.headline)} accent={LABELS.accent.pod} className="lg:!text-[3rem]" />

        {/* Read mode: the still picture of the Pod's own CAD model, where the live one would turn */}
        {!live3d && (
          <figure className="rb-pod-still">
            <img src={href(POD.picture.file)} alt={t(POD.picture.alt)} width={POD.picture.width} height={POD.picture.height} loading="lazy" decoding="async" draggable={false} />
            <figcaption>{t(POD.modelCaption)}</figcaption>
          </figure>
        )}

        <blockquote className="rb-pod__told">
          <div className="label">{t(POD.toldBy)}</div>
          <p>{t(POD.told)}</p>
        </blockquote>

        <div className="rb-pod__planhead">
          <h3>{t(POD.soWeDesigned)}</h3>
          {/* the plan's date, said once; it is the facts date unless the plan's claims say another day */}
          <span>
            {planDate === SITE.asOf && <>{t(SITE.factsAsOf)} </>}
            <time dateTime={planDate}>{fmtDate(planDate)}</time>
          </span>
        </div>
        <ol className="rb-plan">
          {POD.plan.map((line, i) => {
            const c = claim(line.claimId)
            return (
              <li key={t(line.text)} className={`tone--${c.stamp.toLowerCase()}`} data-on={dropped && (lit === i + 1 || lit === 3)}>
                <span className="rb-plan__n" aria-hidden>
                  {i + 1}
                </span>
                <span>{t(line.text)}</span>
                <Stamp kind="proof" value={c.stamp} date={c.date === planDate ? null : c.date} plain />
              </li>
            )
          })}
        </ol>
        <Fold>
          <p className="rb-pod__real">{t(POD.real)}</p>
        </Fold>

        {/* the drop is an animation of the plan: its control says so, with the animation's own stamp and evidence */}
        {live3d && (
          <div className="rb-pod__control card">
            <Mark shape="pod" className="rb-pod__mark" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                {dropped ? (
                  <button type="button" className="btn-secondary min-h-11" onClick={replay}>
                    {t(POD.replay)}
                  </button>
                ) : (
                  <button type="button" className="btn-primary min-h-11" onClick={drop}>
                    {t(LABELS.pod.drop)}
                  </button>
                )}
                <SimTag />
                <ClaimStamp id={POD.animationClaimId} />
              </div>
              <p className="mt-2 text-base leading-snug text-[#d7dde3]">{t(animation.evidence)}</p>
            </div>
          </div>
        )}
      </div>
    </SectionShell>
  )
}
