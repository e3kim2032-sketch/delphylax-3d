import { useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS, PARTS_LEGEND, type PartId } from '../../../data/research'
import { PROBLEM } from '../../../data/problem'
import { HERO, HOW, NEXT, POD } from '../../../data/robot'
import { SITE, TABS } from '../../../data/site'
import { t } from '../../../data/text'
import { SourceLinks, useHref } from '../../../ui'
import { sceneRefs } from '../../../components/canvas/sceneRefs'
import { useSiteStore, type Section } from '../../../store/useSiteStore'
import { Rain } from '../../../motion/Rain'
import { music } from '../../../motion/music'
import { film } from '../../../three/film'
import { LABELS } from '../labels'
import './film.css'

/*
  THE ROBOT PAGE AS A FILM.

  Eddie asked for this page to feel like an interactive video, not a website: constant
  animation, short lines, sound. So with the live 3D scene the page is not scrolled at
  all. It plays:

    - The 3D scene fills the window and never holds still (water, rain, mist, a camera
      that drifts and creeps in during every shot).
    - The page's content is a run of CHAPTERS on one clock. Each chapter is a few BEATS:
      a line or two that comes up like a film title, then gives way to the next. Every
      word, number and source in a beat is read from the same data files the text page
      uses. Nothing is written here.
    - SCROLLING IS THE CLOCK. Every beat of the film is a stretch of the page (about a
      window's height: see BEAT_PX), and where the page is scrolled to is the moment on
      screen, so the reader moves through
      it by scrolling, forwards or back, at any speed. Stop scrolling and the moment
      holds, while the scene goes on moving. Play scrolls the page for you; the bar jumps
      to a chapter.
    - The clock drives the scene through the same controls the scrolled page used
      (`setScroll`, the exploded view, the Pod's drop), so the camera and the boat act out
      each chapter.

  The whole text page is still there: "Read mode" in the header shows it, and it is what
  loads with reduced motion or without WebGL. The Pod's drop says it is an animation, and
  "3D model, not a photo" stays on screen throughout.
*/

interface Chapter {
  id: string
  /** which of the scene's sections this chapter plays in */
  section: Section
  label: string
  /** how long each beat lasts, in seconds */
  beats: number[]
}

const L = LABELS.film
const ORDER = SECTIONS.map((s) => s.id as Section)
const labelOf = (id: Section): string => SECTIONS.find((s) => s.id === id)?.label ?? id
/**
 * How much scrolling one beat takes, in pixels: most of a window's height, so one set of
 * titles is one good scroll and a small move of the wheel never skips a line. (It was
 * tied to the film's seconds before, and Eddie found it far too sensitive.) The part
 * cards are shorter stretches, so that chapter is not a third of the page.
 */
const BEAT_PX = 760
const PART_PX = 480

/**
 * How long a beat is held, from what there is to read in it: about fifteen letters a
 * second, plus time for the titles to arrive and a breath after them. Never less than a
 * title card's four seconds. (When the film is played rather than scrolled, this is what
 * keeps a line from leaving before it has been read.)
 */
function hold(...texts: string[]): number {
  const letters = texts.join(' ').replace(/[^\p{L}\p{N}]/gu, '').length
  return Math.max(4, Math.round((letters / 15 + 2.4) * 10) / 10)
}

const CHAPTERS: Chapter[] = [
  { id: 'rain', section: 'hero', label: t(L.rain), beats: [hold(t(SITE.meaning), t(SITE.meaningFrom)), hold(PROBLEM.stats[0].value, t(PROBLEM.stats[0].label)), 3] },
  { id: 'hero', section: 'hero', label: labelOf('hero'), beats: [4.5, hold(t(HERO.sentence))] },
  {
    id: 'problem',
    section: 'problem',
    label: labelOf('problem'),
    beats: [hold(t(PROBLEM.headline)), ...PROBLEM.stats.slice(1).map((s) => hold(s.value, t(s.label))), hold(t(PROBLEM.why), t(PROBLEM.limit))],
  },
  { id: 'how', section: 'how', label: labelOf('how'), beats: [hold(t(HOW.headline), t(HOW.modelNote)), ...HOW.parts.map((p) => hold(t(p.name), t(p.does)))] },
  { id: 'pod', section: 'pod', label: labelOf('pod'), beats: [hold(t(POD.headline)), hold(t(POD.told)), ...POD.plan.map((line) => hold(t(line))), hold(t(POD.real))] },
  { id: 'next', section: 'next', label: labelOf('next'), beats: [hold(t(NEXT.headline), ...NEXT.items.flatMap((i) => [t(i.name), t(i.text)])), 9] },
]
/** the beat of the Pod chapter whose line is the release: the Pod drops from there on */
const POD_RELEASE = 3
const DUR = CHAPTERS.map((c) => c.beats.reduce((a, b) => a + b, 0))
const START = DUR.map((_, i) => DUR.slice(0, i).reduce((a, b) => a + b, 0))
const TOTAL = DUR.reduce((a, b) => a + b, 0)

/**
 * The page and the clock. Every beat, in order, with when it starts and how long it is
 * (seconds, for Play) and where it starts and how long it is on the page (pixels, for
 * scrolling). A beat's seconds and its pixels are not in proportion: a long sentence is
 * held longer when the film plays, but takes the same scroll as a short one.
 */
const BEATS = CHAPTERS.flatMap((ch, c) => ch.beats.map((seconds, b) => ({ seconds, px: ch.id === 'how' && b > 0 ? PART_PX : BEAT_PX, at: START[c] + ch.beats.slice(0, b).reduce((x, y) => x + y, 0) })))
const BEAT_Y = BEATS.map((_, i) => BEATS.slice(0, i).reduce((x, beat) => x + beat.px, 0))
const PAGE = BEATS.reduce((x, beat) => x + beat.px, 0)

/** the moment of the film for a distance scrolled into it */
function timeAt(y: number): number {
  const yy = Math.min(PAGE - 0.5, Math.max(0, y))
  let i = BEATS.length - 1
  for (let n = 0; n < BEATS.length; n++) {
    if (yy < BEAT_Y[n] + BEATS[n].px) {
      i = n
      break
    }
  }
  return BEATS[i].at + ((yy - BEAT_Y[i]) / BEATS[i].px) * BEATS[i].seconds
}
/** the distance scrolled into the film for a moment of it, and how fast the page moves there when the film plays */
function scrollAt(time: number): { y: number; speed: number } {
  const tt = Math.min(TOTAL - 0.001, Math.max(0, time))
  let i = BEATS.length - 1
  for (let n = 0; n < BEATS.length; n++) {
    if (tt < BEATS[n].at + BEATS[n].seconds) {
      i = n
      break
    }
  }
  return { y: BEAT_Y[i] + ((tt - BEATS[i].at) / BEATS[i].seconds) * BEATS[i].px, speed: BEATS[i].px / BEATS[i].seconds }
}

/** where the clock is: which chapter, which beat, and how far through the chapter (0 to 1) */
function locate(time: number) {
  const tt = Math.min(TOTAL - 0.001, Math.max(0, time))
  let c = CHAPTERS.length - 1
  for (let i = 0; i < CHAPTERS.length; i++) {
    if (tt < START[i] + DUR[i]) {
      c = i
      break
    }
  }
  let local = tt - START[c]
  const u = local / DUR[c]
  let b = 0
  for (; b < CHAPTERS[c].beats.length - 1; b++) {
    if (local < CHAPTERS[c].beats[b]) break
    local -= CHAPTERS[c].beats[b]
  }
  // w: how far through this beat (0 to 1)
  return { c, b, u, w: Math.min(1, local / CHAPTERS[c].beats[b]) }
}

const smooth = (x: number, a: number, b: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}

/** the numbered pin a part has on the model, if it has one */
function pinOf(pin: string | null): PartId | null {
  return pin && PARTS_LEGEND.some((p) => p.id === pin) ? (pin as PartId) : null
}

/* ------------------------------------------------------------------ */
/* The titles: what is on screen for each beat of each chapter          */
/* ------------------------------------------------------------------ */
function Titles({ id, beat, again }: { id: string; beat: number; again: () => void }) {
  const href = useHref()
  if (id === 'rain') {
    const record = PROBLEM.stats[0]
    if (beat === 0) {
      return (
        <div className="fc fc--mid">
          {/* the crest is at the window's edge already: the name stands alone here */}
          <p className="fc-title">{SITE.name}</p>
          {/* what the name means, in Eddie's words, and where the two halves come from */}
          <p className="fc-say">{t(SITE.meaning)}</p>
          <p className="fc-small">{t(SITE.meaningFrom)}</p>
        </div>
      )
    }
    return (
      <div className="fc fc--mid">
        <p className="fc-num">{record.value}</p>
        <p className="fc-say">{t(record.label)}</p>
        <p className="fc-small">
          <SourceLinks sources={record.sources} />
        </p>
      </div>
    )
  }

  if (id === 'hero') {
    if (beat === 0) {
      return (
        <div className="fc">
          <p className="fc-small">
            {t(SITE.kind)} / {t(SITE.builtBy)} / {SITE.competitions.join(', ')}
          </p>
          <h1 className="fc-title">{t(HERO.headline)}</h1>
        </div>
      )
    }
    return (
      <div className="fc">
        <p className="fc-say">{t(HERO.sentence)}</p>
      </div>
    )
  }

  if (id === 'problem') {
    if (beat === 0) {
      return (
        <div className="fc">
          <h2 className="fc-title fc-title--small fc-title--murk">{t(PROBLEM.headline)}</h2>
        </div>
      )
    }
    const stat = PROBLEM.stats[beat]
    if (beat < PROBLEM.stats.length && stat) {
      return (
        <div className="fc">
          <p className="fc-num">{stat.value}</p>
          <p className="fc-say">{t(stat.label)}</p>
          <p className="fc-small">
            <SourceLinks sources={stat.sources} />
          </p>
        </div>
      )
    }
    return (
      <div className="fc">
        <p className="fc-say">{t(PROBLEM.why)}</p>
        <p className="fc-line">{t(PROBLEM.limit)}</p>
      </div>
    )
  }

  if (id === 'how') {
    if (beat === 0) {
      return (
        <div className="fc">
          <h2 className="fc-title fc-title--small">{t(HOW.headline)}</h2>
          <p className="fc-line">{t(HOW.modelNote)}</p>
        </div>
      )
    }
    const part = HOW.parts[beat - 1]
    return (
      <div className="fc">
        <p className="fc-count">
          <b>{String(beat).padStart(2, '0')}</b>
          <span>
            {t(LABELS.how.of)} {HOW.parts.length}
          </span>
        </p>
        <h2 className="fc-title fc-title--small">{t(part.name)}</h2>
        <p className="fc-line">{t(part.does)}</p>
      </div>
    )
  }

  if (id === 'pod') {
    if (beat === 0) {
      return (
        <div className="fc">
          <h2 className="fc-title fc-title--small">{t(POD.headline)}</h2>
        </div>
      )
    }
    if (beat === 1) {
      return (
        <div className="fc">
          <p className="fc-small">{t(POD.toldBy)}</p>
          <p className="fc-say">{t(POD.told)}</p>
        </div>
      )
    }
    if (beat >= 2 && beat < 2 + POD.plan.length) {
      return (
        <div className="fc">
          <p className="fc-small">{t(POD.soWeDesigned)}</p>
          <ol className="fc-plan">
            {POD.plan.map((line, i) => (
              <li key={t(line)} data-on={beat - 2 >= i}>
                <span>{t(line)}</span>
              </li>
            ))}
          </ol>
          {/* the drop on screen has not been seen for real, and says so */}
          {beat >= POD_RELEASE && <p className="fc-small fc-sim">{t(POD.animation)}</p>}
        </div>
      )
    }
    return (
      <div className="fc">
        <p className="fc-line">{t(POD.real)}</p>
      </div>
    )
  }

  // what's next: the last chapter, and the end of the film
  if (beat === 0) {
    return (
      <div className="fc">
        <h2 className="fc-title fc-title--small">{t(NEXT.headline)}</h2>
        <ul className="fc-next">
          {NEXT.items.map((item) => (
            <li key={t(item.name)}>
              <b>{t(item.name)}.</b> {t(item.text)}
            </li>
          ))}
        </ul>
      </div>
    )
  }
  return (
    <div className="fc">
      <ul className="fc-ends">
        <li>
          <a className="fc-link" href={href('journey/')}>
            {t(NEXT.journeyLink)}
          </a>
        </li>
        {TABS.filter((p) => p.id === 'materials' || p.id === 'team').map((p) => (
          <li key={p.id}>
            <a className="fc-link" href={href(p.path)}>
              {t(p.label)}
            </a>
          </li>
        ))}
        <li>
          <button type="button" className="fc-link" onClick={again}>
            {t(L.again)}
          </button>
        </li>
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The film                                                             */
/* ------------------------------------------------------------------ */
/** what a browser counts as the reader acting on the page */
const ACTS = ['pointerdown', 'keydown', 'touchend'] as const
const COARSE = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches
const SOUND_KEY = 'dlx-sound'
/** sound is wanted unless the reader has turned it off before */
function soundWanted(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== '0'
  } catch {
    return true
  }
}
function rememberSound(on: boolean) {
  try {
    window.localStorage.setItem(SOUND_KEY, on ? '1' : '0')
  } catch {
    /* private mode: the choice lasts for this visit only */
  }
}

export function Film() {
  const [at, setAt] = useState({ c: 0, b: 0 })
  const [playing, setPlaying] = useState(false)
  // SOUND IS ON BY DEFAULT. A browser keeps a page silent until the reader's first click, tap or key
  // press, so until then it is 'wait' (and the corner says so). Turned off, it stays off on later visits.
  const [sound, setSound] = useState<'on' | 'off' | 'wait'>(() => (soundWanted() ? 'wait' : 'off'))
  const clock = useRef({ time: 0, playing: false, c: -1, b: -1, top: '' })
  const fills = useRef<(HTMLElement | null)[]>([])
  const root = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const titlesBox = useRef<HTMLDivElement>(null)
  const leader = useRef<SVGSVGElement>(null)

  /** go to a moment of the film: scroll the page to where that moment is */
  const seek = (time: number) => {
    const el = root.current
    if (!el) return
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + scrollAt(time).y)
  }
  const toggle = () => {
    const c = clock.current
    // at the very end, play starts the film again
    if (!c.playing && c.time >= TOTAL - 0.2) seek(0)
    c.playing = !c.playing
    setPlaying(c.playing)
  }
  /** stops waiting for the reader's first act, once the sound button has been used */
  const waiting = useRef<(() => void) | null>(null)
  const toggleSound = () => {
    waiting.current?.()
    if (music.isOn()) {
      music.stop()
      setSound('off')
      rememberSound(false)
    } else {
      setSound(music.start() ? 'on' : 'off')
      rememberSound(true)
    }
  }

  // start the sound as soon as the browser allows it: at once if the reader has already acted on this
  // page, otherwise at their first click, tap or key press (the sound button handles its own click)
  useEffect(() => {
    if (!soundWanted()) return
    const begin = () => {
      if (!music.isOn()) setSound(music.start() ? 'on' : 'off')
    }
    const active = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive
    if (active) {
      begin()
      return
    }
    const onAct = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('.film-sound')) return
      // some keys are not an act a browser counts (Escape, or a key held with Ctrl or Cmd)
      if (e instanceof KeyboardEvent && (e.key === 'Escape' || e.ctrlKey || e.metaKey || e.altKey)) return
      off()
      begin()
    }
    const off = () => ACTS.forEach((name) => window.removeEventListener(name, onAct, true))
    ACTS.forEach((name) => window.addEventListener(name, onAct, true))
    waiting.current = off
    return off
  }, [])

  // the page is a film while this is mounted: no scrolling, and the camera knows
  useEffect(() => {
    film.on = true
    document.documentElement.dataset.film = 'on'
    // the checks in tools/check use this to go to a moment of the film
    ;(window as unknown as { __film?: unknown }).__film = { seek, seconds: TOTAL }
    // a link such as ../#pod opens the film at that chapter
    const want = window.location.hash.slice(1)
    const k = CHAPTERS.findIndex((ch) => ch.id === want || (ch.id !== 'rain' && ch.section === want))
    if (k > 0) window.requestAnimationFrame(() => seek(START[k] + 0.05))
    return () => {
      film.on = false
      film.push = 0
      delete document.documentElement.dataset.film
      music.stop()
    }
  }, [])

  // the clock, and everything it drives
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const k = clock.current
      const el = root.current
      if (!el) return
      // playing: the page is scrolled for the reader, a second of film a second
      if (k.playing && !document.hidden) window.scrollBy(0, scrollAt(k.time).speed * dt)
      // the moment on screen is where the page is scrolled to
      k.time = Math.min(TOTAL - 0.01, timeAt(-el.getBoundingClientRect().top))
      if (k.playing && k.time >= TOTAL - 0.02) {
        k.playing = false
        setPlaying(false)
      }
      const top = window.scrollY < 30 ? '1' : '0'
      if (k.top !== top) {
        k.top = top
        document.documentElement.dataset.top = top
      }
      const { c, b, u, w } = locate(k.time)
      // UP AND DOWN: the titles travel up the window as the page is scrolled through their beat,
      // coming in from below and leaving at the top, so scrolling feels like moving through the film
      if (titlesBox.current) {
        const last = c === CHAPTERS.length - 1 && b === CHAPTERS[c].beats.length - 1
        // the first title (the name) is there when the page opens: it does not wait for the first scroll
        const first = c === 0 && b === 0
        const fade = Math.min(1, first ? 1 : w / 0.1, last ? 1 : (1 - w) / 0.14)
        titlesBox.current.style.transform = `translate3d(0,${((0.42 - w) * 13).toFixed(2)}vh,0)`
        titlesBox.current.style.opacity = Math.max(0, fade).toFixed(3)
      }
      // the flood at the end of the rain rises as far as this beat has been scrolled
      if (sheet.current) sheet.current.style.setProperty('--w', CHAPTERS[c].id === 'rain' && b === 2 ? w.toFixed(4) : '0')
      const ch = CHAPTERS[c]
      if (c !== k.c || b !== k.b) {
        k.c = c
        k.b = b
        setAt({ c, b })
      }

      // the scene: the camera sits at this chapter's view and travels to the next near the end
      const st = useSiteStore.getState()
      const i = ORDER.indexOf(ch.section)
      const next = CHAPTERS[c + 1]
      const j = next ? ORDER.indexOf(next.section) : i
      const s = j !== i ? smooth(u, 0.8, 1) : 0
      const depth = SECTIONS[i].depth + (SECTIONS[j].depth - SECTIONS[i].depth) * s
      st.setScroll((i + s * (j - i)) / (ORDER.length - 1), depth, s > 0.5 ? ORDER[j] : ch.section)
      film.push = u

      // the boat comes apart for "How it works", one part ringed at a time
      if (ch.id === 'how' && s < 0.5) {
        if (!st.explodedOn) st.toggleExploded(true)
        const pin = b > 0 ? pinOf(HOW.parts[b - 1].pin) : null
        if (st.selectedPart !== pin) st.selectPart(pin)
      } else if (st.selectedPart !== null) st.selectPart(null)

      // the Pod is dropped when its release comes up, and goes back if the film is wound back
      if (ch.id === 'pod') {
        if (b >= POD_RELEASE && st.podDropAt === null) {
          st.dropPod()
          window.setTimeout(() => music.splash(), 900)
        }
        if (b < POD_RELEASE && st.podDropAt !== null) st.resetPod()
      }

      music.setDepth(sceneRefs.depth01)
      // sad while it rains on the city; it lifts once the boat is on the water
      music.setMood(ch.id === 'rain' ? 0 : 1)

      // THE LEADER (from the Exploded Teardown style: "the numbers live on the object"). A thin line runs
      // from the part that is ringed on the boat to its label. It grows out as the beat is scrolled into
      // and draws back before the beat ends. A part with no pin on the model has no line.
      const svg = leader.current
      if (svg) {
        // a part ringed in more than one place (the sensors) shows only the spot this card is about
        const spot = ch.id === 'how' && b > 0 ? HOW.parts[b - 1].spot : undefined
        for (const el of document.querySelectorAll<HTMLElement>('.scene-root button[data-spot]')) {
          el.style.visibility = spot && el.dataset.spot !== spot ? 'hidden' : ''
        }
        const ring = spot ? `.scene-root button[data-spot="${spot}"] .sonar-ring` : '.scene-root .sonar-ring'
        const pin = ch.id === 'how' && b > 0 ? document.querySelector(ring)?.closest('button') : null
        const label = pin ? titlesBox.current?.querySelector('.fc-count') : null
        const grow = pin && label ? smooth(w, 0.05, 0.22) * (1 - smooth(w, 0.84, 0.96)) : 0
        if (pin && label && grow > 0.01) {
          const p = pin.getBoundingClientRect()
          const l = label.getBoundingClientRect()
          const x1 = l.right + 16
          const y1 = l.top + l.height * 0.5
          const x2 = p.left + p.width / 2
          const y2 = p.bottom
          // The line never runs through the words. Where the part is behind the label's own text (a
          // phone, where the titles cover the lower half), there is no line: the ring on the part stays.
          const words = [...(label.parentElement?.children ?? [])].filter((el) => el !== label).map((el) => el.getBoundingClientRect())
          let crosses = false
          for (let i = 1; i <= 24 && !crosses; i++) {
            const x = x1 + ((x2 - x1) * i) / 24
            const y = y1 + ((y2 - y1) * i) / 24
            crosses = words.some((r) => x > r.left - 8 && x < r.right + 8 && y > r.top - 6 && y < r.bottom + 6)
          }
          if (crosses) svg.style.opacity = '0'
          else {
            const line = svg.firstElementChild as SVGLineElement
            const dot = svg.lastElementChild as SVGCircleElement
            line.setAttribute('x1', x1.toFixed(1))
            line.setAttribute('y1', y1.toFixed(1))
            line.setAttribute('x2', (x1 + (x2 - x1) * grow).toFixed(1))
            line.setAttribute('y2', (y1 + (y2 - y1) * grow).toFixed(1))
            dot.setAttribute('cx', x2.toFixed(1))
            dot.setAttribute('cy', y2.toFixed(1))
            dot.setAttribute('r', (4.5 * smooth(grow, 0.85, 1)).toFixed(2))
            svg.style.opacity = '1'
          }
        } else svg.style.opacity = '0'
      }

      // the dots down the side: how far each chapter has been scrolled through
      for (let n = 0; n < CHAPTERS.length; n++) {
        const el = fills.current[n]
        if (el) el.style.transform = `scaleY(${n < c ? 1 : n > c ? 0 : u.toFixed(4)})`
      }
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])

  // every action on screen has its sound (the film library's rule): the flood, the boat coming apart, each label
  useEffect(() => {
    const id = CHAPTERS[at.c].id
    if (id === 'rain' && at.b === 2) music.swell(1.6)
    if (id === 'how' && at.b === 0) music.whoosh()
    if (id === 'how' && at.b > 0) music.tick()
  }, [at])

  // space plays and pauses; the reader's own scrolling takes over from Play
  useEffect(() => {
    const stop = () => {
      if (!clock.current.playing) return
      clock.current.playing = false
      setPlaying(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element | null)?.closest?.('input, textarea, button, a, .menu')) return
      if (e.key === ' ') {
        e.preventDefault()
        toggle()
      } else if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) stop()
    }
    window.addEventListener('wheel', stop, { passive: true })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', stop)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const ch = CHAPTERS[at.c]
  const titles = useMemo(
    () => (
      <Titles id={ch.id} beat={at.b} again={() => seek(0)} />
    ),
    [ch.id, at.b],
  )

  return (
    // as tall as the film is long: scrolling down this element is moving through the film
    <div className="film" ref={root} style={{ height: `calc(100svh + ${PAGE}px)` }}>
      <div className="film-stage" data-chapter={ch.id} data-playing={playing}>
        {/* the opening: a sheet of rain over everything, which the flood then lifts away */}
        {ch.id === 'rain' && (
          <div className="film-sheet" ref={sheet} aria-hidden>
            <Rain count={340} />
            <span className="film-sheet__line" />
          </div>
        )}

        <div className="film-shade" aria-hidden />

        {/* the titles of this beat; they rise in, and travel up as the page scrolls */}
        <div className="film-titles" ref={titlesBox}>
          <div key={`${ch.id}-${at.b}`} aria-live="polite">
            {titles}
          </div>
        </div>

        {/* the chapters, as dots down the side: where you are, and a way to jump. A name shows when a dot is pointed at. */}
        <ol className="film-dots" aria-label={t(L.chapters)}>
          {CHAPTERS.map((c, n) => (
            <li key={c.id}>
              <button type="button" onClick={() => seek(START[n] + 0.05)} aria-current={n === at.c ? 'step' : undefined} aria-label={c.label}>
                <span className="film-dots__name" aria-hidden>
                  {c.label}
                </span>
                <span className="film-dots__tick" aria-hidden>
                  <i
                    ref={(el) => {
                      fills.current[n] = el
                    }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ol>

        {/* the corner: play, sound, and at the very start how to move */}
        <div className="film-corner">
          <button type="button" className="film-play" onClick={toggle} aria-label={t(playing ? L.pause : L.play)} data-playing={playing}>
            <i aria-hidden />
          </button>
          <button type="button" className="film-sound" onClick={toggleSound} aria-pressed={sound !== 'off'} data-sound={sound}>
            {t(sound === 'on' ? L.soundOn : sound === 'off' ? L.soundOff : COARSE ? L.soundWaitTap : L.soundWaitClick)}
          </button>
          {ch.id === 'rain' && at.b === 0 && <span className="film-hint">{t(L.scrub)}</span>}
        </div>

        <p className="film-model">{t(HERO.picture.caption)}</p>

        {/* the line from a part to its label */}
        <svg className="film-leader" ref={leader} aria-hidden>
          <line />
          <circle />
        </svg>
      </div>

    </div>
  )
}
