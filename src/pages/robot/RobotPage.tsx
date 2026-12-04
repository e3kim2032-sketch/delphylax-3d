import { lazy, Suspense, useEffect, useState } from 'react'
import '../../index.css'
import '../../ui/navy.css'
import '../../motion/motion.css'
import { revealHeadlines } from '../../motion/reveal'
import { useScrollSync } from '../../hooks/useScrollSync'
import { useSiteStore, useLive3d } from '../../store/useSiteStore'
import { HudOverlay } from '../../components/hud/HudOverlay'
import { SITE } from '../../data/site'
import { t } from '../../data/text'
import { PageContext, rootFor } from '../../ui/root'
import { SiteFooter } from '../../ui/SiteFooter'
import { Film } from './film/Film'
import { Rain } from '../../motion/Rain'
import { sceneRefs } from '../../components/canvas/sceneRefs'

const REDUCED_MOTION = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** under the surface there is no rain to see */
const underWater = () => sceneRefs.depth01 > 0.04
import { Hero } from './Hero'
import { Ribbon } from './Ribbon'
import { Problem } from './Problem'
import { HowItWorks } from './HowItWorks'
import { Pod } from './Pod'
import { FieldTest } from './FieldTest'
import { ProofBoard } from './ProofBoard'
import { Cost } from './Cost'

/*
  THE ROBOT PAGE SHELL (the manager's file: page builders do not edit it).

  The original 3D page from main, with the v2 sections inside it: the live scene behind
  everything, the scroll camera, the header with the four tabs and this page's sections.
  Words paint first: three.js, the scene and the effects load in their own chunks, after
  the text is on screen. Read mode (and a device without WebGL) shows the still backdrop.
*/
const Scene = lazy(() => import('../../components/canvas/Scene').then((m) => ({ default: m.Scene })))

function supportsWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export function RobotPage() {
  useScrollSync()
  const live3d = useLive3d()
  // the film needs the live scene, and is never forced on someone who asked for less motion
  const filmOn = live3d && !REDUCED_MOTION
  const section = useSiteStore((s) => s.section)
  const setSandbox = useSiteStore((s) => s.setSandbox)
  const toggleExploded = useSiteStore((s) => s.toggleExploded)
  const resetPod = useSiteStore((s) => s.resetPod)
  // the scene mounts only after the text has painted, so words always come first
  const [sceneReady, setSceneReady] = useState(false)

  useEffect(() => {
    if (!supportsWebGL()) useSiteStore.getState().setWebglOk(false)
  }, [])

  useEffect(() => {
    if (!live3d || sceneReady) return
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setSceneReady(true), { timeout: 1500 })
      return () => w.cancelIdleCallback?.(id)
    }
    const id = window.setTimeout(() => setSceneReady(true), 300)
    return () => window.clearTimeout(id)
  }, [live3d, sceneReady])

  useEffect(() => {
    document.documentElement.dataset.mode = live3d ? '3d' : 'read'
  }, [live3d])

  // a section's headline rises into place the first time it scrolls into view (never with reduced motion)
  useEffect(() => revealHeadlines(), [])

  useEffect(() => {
    setSandbox(section === 'sandbox')
    document.documentElement.dataset.section = section
    if (section !== 'how') toggleExploded(false)
    if (section !== 'pod') resetPod()
  }, [section, setSandbox, toggleExploded, resetPod])

  return (
    <PageContext.Provider value={{ id: 'robot', root: rootFor('robot') }}>
      <a className="skip-link" href="#main">
        {t(SITE.ui.skip)}
      </a>
      <div className="page-bg" aria-hidden />
      {live3d && sceneReady && (
        <Suspense fallback={null}>
          <Scene />
        </Suspense>
      )}
      {/* it keeps raining over the whole page, except while the camera is under the water */}
      {live3d && <Rain count={85} className="robot-rain" idle={underWater} />}
      <HudOverlay />
      {filmOn ? (
        // with the live scene the page is a film, moved through by scrolling (film/Film.tsx)
        <main id="main" className="relative z-10">
          <Film />
        </main>
      ) : (
        // Read mode, reduced motion or no WebGL: the same content as a page of text.
        // It lets clicks through to the scene; each section turns them back on for its own content.
        <main id="main" className="pointer-events-none relative z-10">
          <Hero />
          <Ribbon />
          <Problem />
          <HowItWorks />
          <Pod />
          <FieldTest />
          <ProofBoard />
          <Cost />
        </main>
      )}
      <SiteFooter />
    </PageContext.Provider>
  )
}
