import { lazy, Suspense, useEffect, useState, type Ref } from 'react'
import { failure } from '../../data/derive'
import { JOURNEY } from '../../data/journey'
import { HERO, POD } from '../../data/robot'
import { t } from '../../data/text'
import { useLive3d, useSiteStore } from '../../store/useSiteStore'
import { LABELS } from './labels'
import models from 'virtual:models'
import { CAD_SETS, cadPart } from '../../data/cad'
import { VERSIONS } from '../../data/versions'
import { fill } from './fill'
import { cadOf, partName, partOf, useJourney } from './state'

/*
  The 3D boat beside the failure list. The chosen failure's part is ringed on the boat;
  a failure with no part on the boat rings nothing and says so. three.js arrives in its
  own chunk, only after the page's words have painted. In Read mode (or with no WebGL)
  there is no canvas: the part is named in words.
*/
const BoatStage = lazy(() => import('../../three/BoatStage'))

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

const FCP = 'first-contentful-paint'

/**
 * Runs `done` once the browser has painted the page's words and is idle. "Painted" is the
 * browser's own first-contentful-paint record, not a guess from animation frames; a
 * browser that never reports one (or a tab that is never shown) goes ahead after 3 s.
 * Returns a function that cancels it.
 */
function afterPaint(done: () => void): () => void {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
    cancelIdleCallback?: (id: number) => void
  }
  let started = false
  let idle = 0
  let timer = 0
  let watch: PerformanceObserver | null = null
  const go = () => {
    if (started) return
    started = true
    watch?.disconnect()
    window.clearTimeout(timer)
    if (w.requestIdleCallback) idle = w.requestIdleCallback(done, { timeout: 1500 })
    else timer = window.setTimeout(done, 300)
  }
  let painted = false
  try {
    painted = performance.getEntriesByName(FCP).length > 0
    if (!painted) {
      watch = new PerformanceObserver((list) => {
        if (list.getEntriesByName(FCP).length > 0) go()
      })
      watch.observe({ type: 'paint', buffered: true })
    }
  } catch {
    /* no paint timing here: the timer below decides */
  }
  if (painted) go()
  else timer = window.setTimeout(go, 3000)
  return () => {
    started = true
    watch?.disconnect()
    if (idle) w.cancelIdleCallback?.(idle)
    window.clearTimeout(timer)
  }
}

export function StagePanel({ panelRef }: { panelRef: Ref<HTMLElement> }) {
  const { chosen, model, showModel } = useJourney()
  const live3d = useLive3d()
  // the stage mounts only after the text has painted, so words always come first
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!supportsWebGL()) useSiteStore.getState().setWebglOk(false)
  }, [])

  useEffect(() => {
    if (!live3d || ready) return
    return afterPaint(() => setReady(true))
  }, [live3d, ready])

  const f = chosen ? failure(chosen) : null
  const part = f ? partOf(f.id) : null
  // the old versions Eddie has supplied a CAD file for
  const cads = VERSIONS.flatMap((v) => {
    const file = cadOf(v.id, models)
    return file ? [{ file, name: t(v.name) }] : []
  })
  const shown = cads.find((c) => c.file === model)
  // one of the printed parts, from its own file
  const part3d = cadPart(model)

  return (
    <aside ref={panelRef} id="boat" className="jr-stage" data-live={live3d} data-state={f ? (part ? 'part' : 'none') : 'idle'} aria-labelledby="boat-label">
      <div className="jr-stage__panel">
        {live3d && (
          <div className="jr-stage__canvas">
            {/* the lens is taller than the window it shows through, so the boat is not tiny on a phone */}
            <div className="jr-stage__lens">
              {ready && (
                <Suspense fallback={null}>
                  <BoatStage part={part} model={model} />
                </Suspense>
              )}
            </div>
          </div>
        )}
        <div className="jr-stage__text">
          {/* the panel leads with the part's name; "where it happened" is said in the line under it */}
          <h2 id="boat-label" className={part3d ? 'jr-stage__part' : !f ? 'jr-stage__hint' : part ? 'jr-stage__part' : 'jr-stage__part jr-stage__part--none'}>
            {part3d ? t(part3d.name) : !f ? t(JOURNEY.stage.hint) : part ? partName(part) : t(JOURNEY.stage.none)}
          </h2>
          {f && (
            <p className="jr-stage__title">
              <span className="jr-stage__where">{t(JOURNEY.stage.label)}:</span> {t(f.title)}
            </p>
          )}
          {f && !part && !part3d && <p className="jr-stage__why">{t(JOURNEY.stage.noneWhy)}</p>}
          {!live3d && <p className="jr-stage__why">{t(JOURNEY.stage.readMode)}</p>}
          {f && (
            <a className="btn-secondary btn-sm jr-back" href={`#f-${f.id}`}>
              {t(LABELS.backToCard)}
            </a>
          )}
        </div>
        {live3d && (
          <div className="jr-stage__foot">
            {/* the two 3D models there are: the boat (a drawing of the plan) and the Pod (its real CAD file) */}
            <span className="jr-stage__models" role="group" aria-label={t(LABELS.models)}>
              <button type="button" aria-pressed={model === 'boat'} onClick={() => showModel('boat')}>
                {t(LABELS.modelBoat)}
              </button>
              <button type="button" aria-pressed={model === 'pod'} onClick={() => showModel('pod')}>
                {t(LABELS.modelPod)}
              </button>
              {cads.map((c) => (
                <button type="button" key={c.file} aria-pressed={model === c.file} onClick={() => showModel(c.file)}>
                  {c.name}
                </button>
              ))}
            </span>
            <span>
              {part3d
                ? fill(LABELS.partCaption, { set: t(CAD_SETS[part3d.set].label), dates: t(CAD_SETS[part3d.set].dates) })
                : shown
                  ? fill(LABELS.cadCaption, { name: shown.name })
                  : model === 'pod'
                    ? t(POD.modelCaption)
                    : t(HERO.picture.caption)}
            </span>
            <span>{model === 'boat' ? t(JOURNEY.stage.drag) : t(LABELS.dragModel)}</span>
          </div>
        )}
      </div>
    </aside>
  )
}
