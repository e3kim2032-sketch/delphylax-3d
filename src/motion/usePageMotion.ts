import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { startMotion } from './engine'
import { revealHeadlines } from './reveal'
import './motion.css'

/**
 * Motion for Journey, Materials and Team: the same smooth scroll and the same one motion
 * loop as the Robot page (src/motion/engine.ts), and headlines that rise as they scroll
 * into view. With reduced motion none of it starts and the page scrolls as the browser does.
 */
export function usePageMotion() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: true })
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    const stopMotion = startMotion(() => ({ y: lenis.scroll, v: lenis.velocity }))
    const stopReveal = revealHeadlines()
    return () => {
      stopReveal()
      stopMotion()
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])
}
