import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { JOURNEY } from '../../data/journey'
import { t } from '../../data/text'
import { useLive3d } from '../../store/useSiteStore'
import { Page, ReadModeButton } from '../../ui'
import { Parts } from './Parts'
import { StagePanel } from './StagePanel'
import { Timeline } from './Timeline'
import { JourneyContext, type JourneyState } from './state'
import './journey.css'

/**
 * The Journey page: how the design got here, in four chapters (the problem, Floodscout,
 * Mudsight, Delphylax), the printed parts from their CAD files, and beside them the live
 * 3D stage with the boat, the Pod or a part.
 */
export function JourneyPage() {
  const stage = useRef<HTMLElement>(null)
  const live3d = useLive3d()

  // what is on the 3D stage: the boat, the Pod, or a part's own CAD file
  const [model, setModel] = useState('boat')
  const showModel = useCallback((next: string) => {
    setModel(next)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    stage.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [])

  // dev only: lets a test put any file on the stage (tools and checks; nothing on the page uses it)
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __journey?: unknown }).__journey = { showModel }
  }, [showModel])

  const state = useMemo<JourneyState>(() => ({ model, showModel }), [model, showModel])

  return (
    <Page id="journey" bare actions={<ReadModeButton />}>
      <JourneyContext.Provider value={state}>
        <div className="jr-page" data-live={live3d}>
          <header className="jr-head">
            <h1 className="jr-counter">{t(JOURNEY.headline)}</h1>
            <p className="page-lead">{t(JOURNEY.sub)}</p>
          </header>
          <StagePanel panelRef={stage} />
          <Timeline />
          <Parts />
        </div>
      </JourneyContext.Provider>
    </Page>
  )
}
