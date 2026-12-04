import { useContext, useEffect, useRef, type RefObject } from 'react'
import { useLive3d } from '../store/useSiteStore'
import { PageContext } from './root'
import type { Pose } from './knight/model'

/**
 * THE KNIGHT: the project's character, and the site's crest.
 *
 * It is a small 3D model built in code (src/ui/knight/model.ts): a round closed helm with
 * two warm lights behind the visor, a dolphin's dorsal fin for its plume, a coral cape and
 * a coral shield that carries the same fin. The helm is closed, so there is no face and it
 * stands for no one on the team.
 *
 * What is on the page first is a still picture of that same model (public/knight/*.webp,
 * made with tools/knight.html). Once the page's words have painted, and only where the
 * knight is on screen, the live model takes the picture's place (src/ui/knight/live.ts): it
 * breathes and blinks, its head follows the pointer, it smiles when pointed at, and it
 * braces behind the shield when the menu's flood strikes. With reduced motion, in Read
 * mode or without WebGL the still picture stays.
 *
 * The knight's box is 1em wide. The picture is drawn larger than the box (the same in the
 * still and the live one), so a thrust shield or a flying cape is never cut off.
 * Decoration only: hidden from screen readers.
 *
 *   <Crest />        the crest: standing, at the window's edge and beside the menu's wheel
 *   <KnightSpot />   the same knight at play somewhere on a page: sitting, by default
 */
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** bring the live model in over the still picture, once the page is quiet and the knight is on screen */
function useLiveKnight(host: RefObject<HTMLElement | null>, live: boolean, pose?: Partial<Pose>) {
  const base = useRef(pose)
  useEffect(() => {
    const el = host.current
    if (!live || !el) return
    let stop: (() => void) | undefined
    let dead = false
    let asked = false
    let idle = 0
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }
    const start = () => {
      // only where it is shown: a phone has no crest at the window's edge, so it never fetches the 3D model for it
      if (asked || dead || el.getClientRects().length === 0) return
      asked = true
      window.removeEventListener('resize', start)
      import('./knight/live')
        .then((m) => {
          if (!dead) stop = m.mountKnight(el, { pose: base.current })
        })
        .catch(() => {
          /* no WebGL here: the still picture stays */
        })
    }
    // after the page's words have painted and the browser has a quiet moment
    if (w.requestIdleCallback) idle = w.requestIdleCallback(start, { timeout: 2500 })
    else idle = window.setTimeout(start, 700)
    window.addEventListener('resize', start)
    return () => {
      dead = true
      if (w.cancelIdleCallback) w.cancelIdleCallback(idle)
      window.clearTimeout(idle)
      window.removeEventListener('resize', start)
      stop?.()
    }
  }, [host, live])
}

export function Crest({ className = '' }: { className?: string }) {
  const { root } = useContext(PageContext)
  const host = useRef<HTMLSpanElement>(null)
  useLiveKnight(host, useLive3d() && !REDUCED)
  return (
    <span ref={host} aria-hidden className={`crest ${className}`}>
      <img className="crest__still" src={`${root}knight/knight.webp`} alt="" width={560} height={770} decoding="async" draggable={false} />
    </span>
  )
}

/** the knight sitting somewhere on a page, legs swinging: it looks at the pointer and waves when it comes close */
const SITTING: Partial<Pose> = { sit: 1, turn: 0.3 }
export function KnightSpot({ className = '' }: { className?: string }) {
  const { root } = useContext(PageContext)
  const host = useRef<HTMLSpanElement>(null)
  useLiveKnight(host, useLive3d() && !REDUCED, SITTING)
  return (
    <span ref={host} aria-hidden className={`crest ${className}`}>
      <img className="crest__still" src={`${root}knight/knight-sit.webp`} alt="" width={560} height={770} loading="lazy" decoding="async" draggable={false} />
    </span>
  )
}
