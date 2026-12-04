import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { DIAL, addDays } from '../../data/derive'
import { FAILURES } from '../../data/failures'
import { useLive3d } from '../../store/useSiteStore'
import { Page, ReadModeButton } from '../../ui'
import { Counter } from './Counter'
import { Dial } from './Dial'
import { Legend } from './Legend'
import { Parts } from './Parts'
import { StagePanel } from './StagePanel'
import { Timeline } from './Timeline'
import { JourneyContext, type JourneyState } from './state'
import './journey.css'

/** the failure a link like journey/#f-heat-camera points at, if any */
function failureInHash(): string | null {
  const id = window.location.hash.replace(/^#f-/, '')
  return window.location.hash.startsWith('#f-') && FAILURES.some((f) => f.id === id) ? id : null
}

/**
 * The Journey page: the failure counter, the build dial, every version with the ledger of
 * its failures, and beside them the live 3D boat, where the chosen failure's part is ringed.
 */
export function JourneyPage() {
  const [chosen, setChosen] = useState<string | null>(null)
  // the dial starts on its last day
  const [index, setIndex] = useState(DIAL.days)
  const stage = useRef<HTMLElement>(null)
  const live3d = useLive3d()

  // Choosing a card opens it and closes the one chosen before, so heights above it can
  // change. The page must not jump under the reader: remember where the card was on the
  // screen, and once the page is laid out again put it back exactly there.
  const held = useRef<{ id: string; top: number } | null>(null)
  const choose = useCallback((id: string) => {
    const card = document.getElementById(`f-${id}`)
    held.current = card ? { id, top: card.getBoundingClientRect().top } : null
    setChosen(id)
  }, [])
  useLayoutEffect(() => {
    const h = held.current
    held.current = null
    if (!h || h.id !== chosen) return
    const card = document.getElementById(`f-${h.id}`)
    if (!card) return
    const moved = card.getBoundingClientRect().top - h.top
    if (Math.abs(moved) > 0.1) window.scrollBy({ top: moved, behavior: 'instant' })
  }, [chosen])

  // a link to one failure card ("journey/#f-heat-camera") arrives with that card chosen and open
  useEffect(() => {
    const fromHash = () => {
      const id = failureInHash()
      if (!id) return
      // under the header first, then choose it there: opening it must not move it
      document.getElementById(`f-${id}`)?.scrollIntoView()
      choose(id)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [choose])

  const showOnBoat = useCallback((id: string) => {
    held.current = null
    setChosen(id)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    stage.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [])

  // what is on the 3D stage: the boat, the Pod, or a version's own CAD file. Choosing a failure brings the boat back.
  const [model, setModel] = useState('boat')
  const [seenChosen, setSeenChosen] = useState(chosen)
  if (seenChosen !== chosen) {
    setSeenChosen(chosen)
    if (chosen && model !== 'boat') setModel('boat')
  }
  const showModel = useCallback((next: string) => {
    setModel(next)
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    stage.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [])

  // dev only: lets a test put any file on the stage (tools and checks; nothing on the page uses it)
  useEffect(() => {
    if (import.meta.env.DEV) (window as unknown as { __journey?: unknown }).__journey = { showModel }
  }, [showModel])

  const state = useMemo<JourneyState>(() => ({ chosen, choose, showOnBoat, day: addDays(DIAL.start, index), model, showModel }), [chosen, choose, showOnBoat, index, model, showModel])

  return (
    <Page id="journey" bare actions={<ReadModeButton />}>
      <JourneyContext.Provider value={state}>
        <div className="jr-page" data-live={live3d}>
          <Counter />
          <Dial index={index} onChange={setIndex} />
          <StagePanel panelRef={stage} />
          <Timeline />
          <Parts />
          <Legend />
        </div>
      </JourneyContext.Provider>
    </Page>
  )
}
