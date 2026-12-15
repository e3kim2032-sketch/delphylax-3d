import { useEffect, useRef, useState } from 'react'
import { POD } from '../../data/robot'
import { t } from '../../data/text'
import { Mark, useHref } from '../../ui'
import { SectionShell } from '../../components/ui/primitives'
import { useSiteStore, useLive3d } from '../../store/useSiteStore'
import { SectionHead } from './SectionHead'
import { LABELS } from './labels'
import './sections.css'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The Pod, told as one column of text down the left of the scene: what firefighters told
 * the team, the design line by line, and the Pod itself. The 3D scene beside the words
 * shows the real Pod model turning slowly, then acts the design out: the Pod drops into
 * the water and the boat moves away.
 *
 * The drop has not been seen for real, so its control is the one framed thing in the
 * section and says it is an animation. In Read mode a still picture of the Pod's CAD
 * model stands in, and there is no animation to control.
 */
export function Pod() {
  const href = useHref()
  const live3d = useLive3d()
  const section = useSiteStore((s) => s.section)
  const podDropAt = useSiteStore((s) => s.podDropAt)
  const dropPod = useSiteStore((s) => s.dropPod)
  const resetPod = useSiteStore((s) => s.resetPod)
  const dropped = podDropAt !== null

  // the Pod turns slowly on show first; the drop then plays once by itself (never with reduced motion)
  useEffect(() => {
    if (!live3d || section !== 'pod' || prefersReducedMotion()) return
    const id = window.setTimeout(() => {
      if (useSiteStore.getState().podDropAt === null) dropPod()
    }, 4200)
    return () => window.clearTimeout(id)
  }, [live3d, section, dropPod])

  // each line of the design lights up as the scene acts it out: the release at the drop, then the glow,
  // then the boat backing away, then all of them
  const ALL = POD.plan.length + 1
  const [shown, setShown] = useState<{ at: number | null; step: number }>({ at: null, step: 0 })
  useEffect(() => {
    if (podDropAt === null || prefersReducedMotion()) return
    const ids = [950, 2100, 3300].map((ms, i) => window.setTimeout(() => setShown({ at: podDropAt, step: i === 2 ? ALL : i + 3 }), ms))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [podDropAt, ALL])
  const lit = podDropAt === null ? 0 : prefersReducedMotion() ? ALL : shown.at === podDropAt ? shown.step : 2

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
        </div>
        <ol className="rb-plan">
          {POD.plan.map((line, i) => (
            <li key={t(line)} data-on={dropped && (lit === i + 1 || lit === ALL)}>
              <span className="rb-plan__n" aria-hidden>
                {i + 1}
              </span>
              <span>{t(line)}</span>
            </li>
          ))}
        </ol>
        <p className="rb-pod__real">{t(POD.real)}</p>

        {/* the drop has not been seen for real: its control says it is an animation */}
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
              </div>
              <p className="mt-2 text-base leading-snug text-[#d7dde3]">{t(POD.animation)}</p>
            </div>
          </div>
        )}
      </div>
    </SectionShell>
  )
}
