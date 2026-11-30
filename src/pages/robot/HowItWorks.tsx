import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { HOW, type HowPart } from '../../data/robot'
import { PROOF_BOARD } from '../../data/status'
import { PARTS_LEGEND, type PartId } from '../../data/research'
import { SITE } from '../../data/site'
import { AS_OF_LABEL, claim } from '../../data/derive'
import { t } from '../../data/text'
import { Stamp } from '../../ui'
import { useSiteStore, useLive3d } from '../../store/useSiteStore'
import { SectionHead } from './SectionHead'
import { FailureLinks } from './FailureLinks'
import { LABELS } from './labels'
import './sections.css'

/** the same words, whatever the capitals ("LiDAR" and "Lidar") */
const sameWords = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/** the numbered pin a part has on the 3D model: its number there (its place in PARTS_LEGEND, from 1) */
function pinOf(part: HowPart) {
  const at = PARTS_LEGEND.findIndex((p) => p.id === part.pin)
  return at < 0 ? null : { id: PARTS_LEGEND[at].id as PartId, n: at + 1 }
}

/** true on a phone-width screen (under 640 px), where each part row starts closed */
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)')
    const on = () => setNarrow(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return narrow
}

/**
 * One part. Its row number is its place in this list (01 to 13); the number of its pin on
 * the 3D model is only in the "Pin n on the model" line. The head of the row is the name,
 * the claim the stamp is about (when that is not the part's own name) and the stamp as a
 * plain word, always top right. Under it: what the part does, and, for a claim that has no row on the
 * proof board, its evidence and failure stories.
 *
 * With the live model on, a part that has a pin is a button: choosing it takes the boat
 * apart and lights that pin. On a phone every row starts closed (head only) and the name
 * is a button that opens it; the text under it stays in the page while closed.
 */
function PartRow({ part, index, live3d, narrow }: { part: HowPart; index: number; live3d: boolean; narrow: boolean }) {
  const selected = useSiteStore((s) => s.selectedPart)
  const explodedOn = useSiteStore((s) => s.explodedOn)
  const [open, setOpen] = useState(false)
  const c = claim(part.claimId)
  const onBoard = PROOF_BOARD.includes(c.id)
  const showLabel = !sameWords(t(c.feature), t(part.name))
  const pin = live3d ? pinOf(part) : null
  const on = pin !== null && explodedOn && selected === pin.id
  const moreId = `how-part-${part.id}`
  const pinLine = pin ? t(HOW.pinLabel).replace('{n}', String(pin.n)) : null
  const words = t(part.name).split(' ')

  /** light this part's pin on the model, or clear it */
  const choose = (want: boolean) => {
    if (!pin) return
    const st = useSiteStore.getState()
    if (!want) {
      if (st.selectedPart === pin.id) st.selectPart(null)
      return
    }
    st.selectPart(pin.id)
    // the model only comes apart while this section is the one on screen
    if (st.section === 'how') st.toggleExploded(true)
  }
  const press = () => {
    if (narrow) {
      setOpen(!open)
      choose(!open)
    } else choose(!on)
  }

  const isButton = narrow || pin !== null
  return (
    <li className="rb-part" data-on={on} data-open={narrow ? open : undefined} data-click={isButton ? 'true' : undefined}>
      <div className="rb-part-head">
        <h3>
          <span className="rb-num" aria-hidden>
            {String(index + 1).padStart(2, '0')}
          </span>
          {isButton ? (
            <button type="button" className="rb-part-btn" onClick={press} {...(narrow ? { 'aria-expanded': open, 'aria-controls': moreId } : { 'aria-pressed': on })}>
              {narrow ? (
                <>
                  {/* the arrow never wraps to a line of its own: it stays with the last word */}
                  {words.slice(0, -1).join(' ')}{' '}
                  <span className="whitespace-nowrap">
                    {words[words.length - 1]}
                    <ChevronDown size={15} className="rb-part-chevron" aria-hidden />
                  </span>
                </>
              ) : (
                t(part.name)
              )}
            </button>
          ) : (
            <span>{t(part.name)}</span>
          )}
        </h3>
        {/* the date is said once, above the list: a row prints its own only when it is another day */}
        <Stamp kind="proof" value={c.stamp} date={c.date === SITE.asOf ? null : c.date} plain />
        {(showLabel || (pinLine && !narrow)) && (
          <div className="label rb-part-meta">
            {showLabel && (
              <span>
                {t(HOW.proofLabel)}: {t(c.feature)}
              </span>
            )}
            {pinLine && !narrow && <span className="rb-pin-label">{pinLine}</span>}
          </div>
        )}
      </div>
      {/* a link inside a closed row opens the row when the keyboard reaches it */}
      <div id={moreId} className="rb-part-more" onFocus={narrow && !open ? () => setOpen(true) : undefined}>
        <p className="text-base leading-normal text-[#d7dde3]">{t(part.does)}</p>
        {!onBoard && (
          <>
            <p className="mt-1 text-base leading-normal text-[#aab8c2]">{t(c.evidence)}</p>
            <FailureLinks ids={c.failureIds} className="rb-fail--row" />
          </>
        )}
        {pinLine && narrow && <div className="label rb-pin-label mt-2">{pinLine}</div>}
      </div>
    </li>
  )
}

/**
 * How it works. On a laptop the boat floats in the middle of the screen with nothing over
 * it. The words and the two switches stay on the left; the list of parts is one solid
 * panel flush to the right edge of the window, as tall as the section, and scrolls past.
 * The list says its date once, at its top. In Read mode there is no model, so the
 * switches go and the list reads as plain rows in two columns.
 */
export function HowItWorks() {
  const live3d = useLive3d()
  const narrow = useNarrow()
  const explodedOn = useSiteStore((s) => s.explodedOn)
  const toggleExploded = useSiteStore((s) => s.toggleExploded)
  const lights = useSiteStore((s) => s.lights)
  const toggleLights = useSiteStore((s) => s.toggleLights)
  const selectPart = useSiteStore((s) => s.selectPart)

  const apart = () => {
    if (explodedOn) selectPart(null)
    toggleExploded()
  }

  return (
    <section id="how" className="rb-how" data-live={live3d}>
      <div className="rb-how__side">
        <div className="rb-side">
          <SectionHead text={t(HOW.headline).replace('{n}', String(HOW.parts.length))} accent="first" className="lg:!text-[2rem] xl:!text-[2.4rem]" />
          <p className="mt-5 text-[1.0625rem] leading-relaxed text-[#eef3f6]">{t(HOW.intro)}</p>
          {live3d && (
            <>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button type="button" className={`${explodedOn ? 'btn-secondary' : 'btn-primary'} min-h-11 !px-4`} onClick={apart}>
                  {t(explodedOn ? HOW.putBack : HOW.takeApart)}
                </button>
                <button type="button" className="btn-secondary min-h-11 !px-4" aria-pressed={lights} onClick={() => toggleLights()}>
                  {t(lights ? HOW.lightsOn : HOW.lightsOff)}
                </button>
              </div>
              <p className="mt-4 text-base leading-normal text-[#d7dde3]">{t(HOW.modelNote)}</p>
            </>
          )}
        </div>
      </div>

      <div className="rb-how__panel">
        <p className="rb-how__asof">
          {t(SITE.factsAsOf)} <time dateTime={SITE.asOf}>{AS_OF_LABEL}</time>
        </p>
        <div className="rb-how__cols">
          <span className="label">
            {t(LABELS.part)} · {t(LABELS.does)}
          </span>
          <span className="label">{t(HOW.proofLabel)}</span>
        </div>
        <ol className={live3d ? undefined : 'rb-parts--wide'}>
          {HOW.parts.map((part, i) => (
            <PartRow key={part.id} part={part} index={i} live3d={live3d} narrow={narrow} />
          ))}
        </ol>
      </div>
    </section>
  )
}
