import { useContext, useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { SIMULATOR, SITE, TABS, type PageId } from '../data/site'
import { buildCost, failureCounts, failureCounterText, won } from '../data/derive'
import { MATERIALS, PRINTED } from '../data/materials'
import { RECEIPT } from '../data/receipt'
import { HERO } from '../data/robot'
import { MEMBERS, TEAM } from '../data/team'
import { t } from '../data/text'
import { PriceMark, Stamp } from './Stamp'
import { Crest } from './Crest'
import { PageContext } from './root'
import './menu.css'

/**
 * THE MENU. One word in the header opens a full-window sheet with the site's pages on a
 * wheel: the list turns with the scroll wheel, a drag or the arrow keys, it never ends,
 * and the page in the middle is the one in full ink. Behind the wheel is a picture of
 * that page (a capture of the page itself, public/menu/), which changes as the wheel
 * turns; beside it, one figure from that page, taken from the data. Every item is a link.
 *
 * With reduced motion the wheel is a plain list of the pages. Escape closes it.
 */
const N = TABS.length
/** the list is drawn this many times over, so the wheel can turn without running out */
const LOOPS = 5
const MID = Math.floor(LOOPS / 2)
const STILL = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * One figure for each page, beside the wheel. Every one is read from the data files, so
 * it can never differ from what the page itself shows.
 */
function Figure({ id }: { id: PageId }) {
  if (id === 'journey') {
    return (
      <>
        <b>{failureCounts().broke}</b>
        <p>{failureCounterText()}</p>
      </>
    )
  }
  if (id === 'materials') {
    const cost = buildCost()
    return (
      <>
        <b>{MATERIALS.length + PRINTED.length}</b>
        <p>
          {t(RECEIPT.intro)} {t(RECEIPT.totals.robot)} {won(cost.won)} <PriceMark kind={cost.kind} long />
        </p>
      </>
    )
  }
  if (id === 'simulator') {
    return (
      <>
        <b>{SIMULATOR.experiments}</b>
        <p>
          {t(SIMULATOR.line)} <Stamp kind="proof" value="SIMULATED" plain />
        </p>
      </>
    )
  }
  if (id === 'team') {
    return (
      <>
        <b>{MEMBERS.length}</b>
        <p>{t(TEAM.headline)}</p>
      </>
    )
  }
  return (
    <>
      <b>{t(HERO.dimensions.length).match(/\d+/)?.[0]}</b>
      <p>
        {t(HERO.dimensions.length)}. {t(HERO.dimensions.width)}. {t(HERO.picture.caption)}.
      </p>
    </>
  )
}

/** move the keyboard to the item the wheel is turning to */
function focusMiddle(list: HTMLElement | null, to: number) {
  const k = ((Math.round(to) % N) + N) % N
  list?.querySelectorAll<HTMLAnchorElement>('a')[MID * N + k]?.focus({ preventScroll: true })
}

/**
 * THE FLOOD, THE KNIGHT AND THE SHIELD. Opening the menu is a small scene:
 *
 *   1. A surge of flood water comes in fast from the far side of the window, aimed at
 *      the knight (the crest): a long tongue of water with foam at its head.
 *   2. The knight raises a shield. The surge breaks on it: rings spread from the blow,
 *      spray flies up and falls, and the shield is driven back and holds.
 *   3. The shield answers: coral floods out from it across the whole window, and when it
 *      clears the menu is there.
 *
 * On a narrow screen there is no crest at the window's edge, so the coral simply spreads
 * from the Menu button. With reduced motion the menu just opens.
 */
const wait = (ms: number) => new Promise((done) => window.setTimeout(done, ms))

function piece(className: string, style: Partial<CSSStyleDeclaration>): HTMLElement {
  const el = document.createElement('div')
  el.className = className
  el.setAttribute('aria-hidden', 'true')
  Object.assign(el.style, style)
  document.body.appendChild(el)
  return el
}

async function shoot(from: HTMLElement | null, crest: HTMLElement | null): Promise<HTMLElement | null> {
  if (STILL || !from || !('animate' in from)) return null
  const W = window.innerWidth
  const H = window.innerHeight
  const flood = piece('menu-shot', {})
  const far = Math.hypot(W, H)
  // the crest is at the window's edge only on a wide screen (a fixed element has no offsetParent, so ask for its box)
  const shield = crest && crest.getClientRects().length > 0 ? crest : null
  if (!shield) {
    const r = from.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    await flood.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${far}px at ${x}px ${y}px)` }], { duration: 520, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' }).finished
    return flood
  }
  // the crest's box: its own animations move it a little, so take the box it is laid out in
  const mark = shield.querySelector<HTMLElement>('.crest')
  const r = (mark ?? shield).getBoundingClientRect()
  // the shield is at the knight's front: thrust out, its face is just past the crest's box; its middle is where the coral starts
  const cy = r.top + r.height * 0.76
  const hit = r.left + r.width * 1.14
  const cx = r.left + r.width * 0.9
  const made: HTMLElement[] = []

  // the knight braces: it turns into the blow and thrusts the shield out to meet the water (src/ui/knight/live.ts)
  if (mark) {
    mark.dispatchEvent(new CustomEvent('dlx:brace'))
    mark.dataset.brace = '1'
    window.setTimeout(() => delete mark.dataset.brace, 1100)
  }

  // 1. the surge, from the far edge of the window to the shield, with drops flying beside it
  const reach = Math.min(W * 0.66, 820)
  const surge = piece('menu-surge', { top: `${cy}px`, left: `${hit}px`, width: `${reach}px` })
  made.push(surge)
  const flight = { duration: 340, easing: 'cubic-bezier(0.55, 0, 0.9, 0.5)', fill: 'forwards' as const }
  for (let i = 0; i < 7; i++) {
    const size = 5 + Math.random() * 8
    const lead = 60 + Math.random() * reach * 0.6
    const off = (Math.random() - 0.5) * 54
    const drop = piece('menu-drop', { top: `${cy + off}px`, left: `${hit + lead}px`, width: `${size}px`, height: `${size}px` })
    made.push(drop)
    drop.animate([{ transform: `translate(${W}px,-50%)`, opacity: 1 }, { transform: 'translate(0,-50%)', opacity: 1, offset: 0.92 }, { transform: 'translate(-30px,-50%)', opacity: 0 }], flight)
  }
  await surge.animate([{ transform: `translate(${W}px,-50%) scaleY(0.7)` }, { transform: 'translate(0,-50%) scaleY(1)' }], flight).finished

  // 2. it breaks on the shield: rings spread from the blow, spray flies up and falls back
  for (const [delay, size] of [
    [0, 3.6],
    [110, 2.5],
  ]) {
    const ring = piece('menu-ring', { top: `${cy}px`, left: `${hit}px` })
    made.push(ring)
    ring.animate([{ transform: 'translate(-50%,-50%) scale(0.15)', opacity: 1 }, { transform: `translate(-50%,-50%) scale(${size})`, opacity: 0 }], { duration: 620, delay, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)', fill: 'both' })
  }
  for (let i = 0; i < 14; i++) {
    // the spray fans out ahead of the shield, up and down, and gravity takes it
    const angle = (-80 + Math.random() * 160) * (Math.PI / 180)
    const far2 = 50 + Math.random() * 120
    const dx = Math.cos(angle) * far2
    const dy = Math.sin(angle) * far2
    const size = 4 + Math.random() * 9
    const drop = piece('menu-drop', { top: `${cy}px`, left: `${hit}px`, width: `${size}px`, height: `${size}px` })
    made.push(drop)
    drop.animate(
      [
        { transform: 'translate(0,-50%) scale(0.6)', opacity: 1 },
        { transform: `translate(${dx}px,calc(-50% + ${dy}px)) scale(1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx * 1.25}px,calc(-50% + ${dy + 90 + Math.random() * 60}px)) scale(0.5)`, opacity: 0 },
      ],
      { duration: 520 + Math.random() * 260, easing: 'cubic-bezier(0.2, 0.7, 0.5, 1)', fill: 'forwards' },
    )
  }
  // the body of the surge piles up against the shield and falls away
  surge.animate(
    [
      { transform: 'translate(0,-50%) scale(1,1)', opacity: 1 },
      { transform: 'translate(0,-50%) scale(0.55,2.1)', opacity: 0.9, offset: 0.4 },
      { transform: 'translate(0,calc(-50% + 46px)) scale(0.25,1.2)', opacity: 0 },
    ],
    { duration: 480, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)', fill: 'forwards' },
  )
  await wait(210)

  // 3. the shield answers: coral floods out from it
  await flood.animate([{ clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${far}px at ${cx}px ${cy}px)` }], { duration: 600, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' }).finished
  for (const el of made) el.remove()
  return flood
}

export function MenuButton({ onOpenChange }: { onOpenChange?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false)
  const dolphin = useRef<HTMLButtonElement>(null)
  const busy = useRef(false)
  const set = (v: boolean) => {
    setOpen(v)
    onOpenChange?.(v)
  }
  // the opening of the Robot page ends on the menu: it asks for it with this event
  useEffect(() => {
    const onAsk = () => {
      setOpen(true)
      onOpenChange?.(true)
    }
    window.addEventListener('dlx:menu', onAsk)
    return () => window.removeEventListener('dlx:menu', onAsk)
  }, [onOpenChange])
  const openFrom = async (from: HTMLElement | null) => {
    if (busy.current || open) return
    busy.current = true
    const flood = await shoot(from, dolphin.current)
    set(true)
    busy.current = false
    if (!flood) return
    // the coral clears off the menu, and is gone
    flood.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.then(() => flood.remove())
  }
  return (
    <>
      <button type="button" className="menu-button" aria-haspopup="dialog" aria-expanded={open} onClick={(e) => openFrom(e.currentTarget)}>
        {t(SITE.ui.menu)}
      </button>
      {createPortal(
        // the dolphin at the edge of the window: it opens the menu too (wide screens only)
        <button type="button" ref={dolphin} className="menu-dolphin" aria-label={`${t(SITE.ui.guide)} ${t(SITE.ui.menu)}`} aria-haspopup="dialog" aria-expanded={open} onClick={(e) => openFrom(e.currentTarget)}>
          <Crest />
          {/* its banner: what the knight is for, in its own words (the header has the plain word) */}
          <span className="menu-dolphin__flag" aria-hidden>
            {t(SITE.ui.guide)}
          </span>
        </button>,
        document.body,
      )}
      {open && createPortal(<MenuSheet close={() => set(false)} />, document.body)}
    </>
  )
}

function MenuSheet({ close }: { close: () => void }) {
  const { id, root } = useContext(PageContext)
  const here = Math.max(0, TABS.findIndex((p) => p.id === id))
  const still = STILL
  const list = useRef<HTMLDivElement>(null)
  const wheel = useRef<HTMLElement>(null)
  // where the wheel is, in items (it may be any number: the list repeats), and where it is heading
  const pos = useRef({ cur: here, to: here, touched: 0, dragY: null as number | null })
  // the page in the middle of the wheel: its picture is the one behind, its figure the one beside
  const [mid, setMid] = useState(here)

  // the page behind does not scroll while the menu is open
  useEffect(() => {
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = 'hidden'
    html.dataset.menu = 'open'
    return () => {
      html.style.overflow = was
      delete html.dataset.menu
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (still) return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        pos.current.to = Math.round(pos.current.to) + (e.key === 'ArrowDown' ? 1 : -1)
        pos.current.touched = performance.now()
        focusMiddle(list.current, pos.current.to)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, still])

  // the wheel itself: one loop of its own while the menu is open
  useEffect(() => {
    if (still) return
    const el = wheel.current
    const ul = list.current
    if (!el || !ul) return
    const p = pos.current
    const items = [...ul.querySelectorAll<HTMLElement>('a')]
    let raf = 0
    let last = performance.now()
    let shownMid = here
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      p.to += Math.max(-1.2, Math.min(1.2, e.deltaY / 160))
      p.touched = performance.now()
    }
    const onDown = (e: PointerEvent) => {
      p.dragY = e.clientY
    }
    const onMove = (e: PointerEvent) => {
      if (p.dragY === null) return
      const h = items[0]?.offsetHeight || 1
      p.to -= (e.clientY - p.dragY) / h
      p.dragY = e.clientY
      p.touched = performance.now()
    }
    const onUp = () => {
      p.dragY = null
    }
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // left alone for a moment, the wheel settles on the nearest page
      if (p.dragY === null && now - p.touched > 160) p.to = Math.round(p.to)
      p.cur += (p.to - p.cur) * (1 - Math.exp(-dt * 9))
      const h = items[0]?.offsetHeight || 1
      const d = MID * N + ((((p.cur % N) + N) % N))
      const k = ((Math.round(p.cur) % N) + N) % N
      if (k !== shownMid) {
        shownMid = k
        setMid(k)
      }
      ul.style.transform = `translate3d(0,${(el.clientHeight / 2 - (d + 0.5) * h).toFixed(1)}px,0)`
      items.forEach((it, j) => {
        const dist = Math.abs(j - d)
        it.style.opacity = String(Math.max(0, 1 - Math.min(1, dist) * 0.7 - Math.max(0, dist - 1) * 0.11).toFixed(3))
        it.style.transform = `translate3d(${(Math.max(0, 1 - dist) * 2.4).toFixed(2)}rem,0,0)`
      })
      raf = requestAnimationFrame(frame)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    raf = requestAnimationFrame(frame)
    focusMiddle(ul, here)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [still, here])

  const loops = still ? [0] : Array.from({ length: LOOPS }, (_, i) => i)
  return (
    <div className="menu" role="dialog" aria-modal="true" aria-label={t(SITE.ui.pages)} data-still={still}>
      <div className="menu__bar">
        <span className="site-wordmark">{SITE.name.toUpperCase()}</span>
        <button type="button" className="menu-button" onClick={close}>
          {t(SITE.ui.close)}
        </button>
      </div>
      {/* a picture of each page; the one for the page in the middle of the wheel is on */}
      <div className="menu__bgs" aria-hidden>
        {TABS.map((p, k) => (
          <i key={p.id} data-on={k === mid} style={{ backgroundImage: `url(${root}menu/${p.id}.webp)` }} />
        ))}
      </div>
      <Crest className="menu__mark" />
      <nav className="menu__wheel" ref={wheel} aria-label={t(SITE.ui.pages)}>
        <div className="menu__list" ref={list}>
          {loops.map((loop) =>
            TABS.map((p, k) => {
              // only one copy of the list is for the keyboard and for screen readers
              const real = still || loop === MID
              return (
                <a
                  key={`${loop}-${p.id}`}
                  href={`${root}${p.path}`}
                  aria-current={p.id === id ? 'page' : undefined}
                  aria-hidden={real ? undefined : true}
                  tabIndex={real ? 0 : -1}
                  style={{ '--k': k } as CSSProperties}
                  draggable={false}
                  // the page you are already on: the menu just closes
                  onClick={p.id === id ? (e) => (e.preventDefault(), close()) : undefined}
                >
                  {t(p.label)}
                </a>
              )
            }),
          )}
        </div>
      </nav>
      <div className="menu__figure" key={TABS[mid].id}>
        <Figure id={TABS[mid].id} />
      </div>
      <p className="menu__meta">
        <span>{t(SITE.builtBy)}</span>
        <span>{SITE.competitions.join(', ')}</span>
      </p>
    </div>
  )
}
