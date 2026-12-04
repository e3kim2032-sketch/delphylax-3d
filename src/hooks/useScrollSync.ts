import { useEffect } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSiteStore, type Section } from '../store/useSiteStore'
import { SECTIONS } from '../data/research'
import { startMotion } from '../motion/engine'
import { film } from '../three/film'

gsap.registerPlugin(ScrollTrigger)

let lenisInstance: Lenis | null = null

/**
 * Lenis stops short of an element by the page's scroll-padding-top. Sections already carry
 * their own top padding for the fixed header, so that amount is added back: a section lands
 * with its top edge at the top of the window.
 */
const headerAllowance = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0

export function scrollToSection(id: Section, offset = 0) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenisInstance) lenisInstance.scrollTo(el, { offset: offset + headerAllowance(), duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) })
  else el.scrollIntoView({ behavior: 'smooth' })
}

/** Freeze or release page scrolling (used while a full-screen photo is open). */
export function lockScroll(locked: boolean) {
  if (locked) lenisInstance?.stop()
  else lenisInstance?.start()
}

/**
 * Lenis inertial scrolling, synced to the GSAP ticker (which R3F shares the
 * browser RAF with), feeding ScrollTrigger and the site store.
 */
export function useScrollSync() {
  const setScroll = useSiteStore((s) => s.setScroll)
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = new Lenis({
      lerp: reduce ? 1 : 0.085,
      // a turn of the wheel moves the page a little less than the browser's own step: the Robot film
      // is moved through by scrolling, and it must not race past a line
      wheelMultiplier: 0.72,
      smoothWheel: !reduce,
    })
    lenisInstance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    // the page's own motion runs on the same frame, from the same smooth scroll (never with reduced motion)
    const stopMotion = reduce ? null : startMotion(() => ({ y: lenis.scroll, v: lenis.velocity }))

    const ids = SECTIONS.map((s) => s.id)
    const compute = () => {
      // as a film, the page's clock sets the scene (src/pages/robot/film/Film.tsx): nothing to work out here
      if (film.on) return
      const els = ids.map((id) => document.getElementById(id))
      const y = lenis.scroll
      const vh = window.innerHeight
      const tops = els.map((el) => (el ? el.offsetTop : 0))
      // continuous section progress: i + frac
      let i = 0
      for (let k = 0; k < tops.length; k++) if (y + vh * 0.45 >= tops[k]) i = k
      const next = Math.min(i + 1, tops.length - 1)
      const span = Math.max(1, tops[next] - tops[i])
      const frac = i === next ? 1 : Math.min(1, Math.max(0, (y - tops[i]) / span))
      const sp = i + frac
      const progress = sp / (ids.length - 1)
      const depth = SECTIONS[i].depth + (SECTIONS[next].depth - SECTIONS[i].depth) * frac
      setScroll(progress, depth, ids[i])
      // the header floats on the scene only at the very top of the page
      const top = y < 30 ? '1' : '0'
      if (document.documentElement.dataset.top !== top) document.documentElement.dataset.top = top
    }
    lenis.on('scroll', compute)
    compute()

    // a link such as ../#pod (from the Team page) opens the page at that section
    const wanted = window.location.hash.slice(1)
    const jump = ids.includes(wanted as Section)
      ? window.setTimeout(() => {
          const el = document.getElementById(wanted)
          if (el) lenis.scrollTo(el, { immediate: true, force: true, offset: headerAllowance() })
        }, 80)
      : 0
    const onResize = () => {
      compute()
      ScrollTrigger.refresh()
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.clearTimeout(jump)
      window.removeEventListener('resize', onResize)
      stopMotion?.()
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisInstance = null
    }
  }, [setScroll])
}
