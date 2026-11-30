import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Radio, Crosshair, BookOpen } from 'lucide-react'
import { DelphylaxMark } from '../ui/DelphylaxLogo'
import { SiteTabs } from '../ui/SiteTabs'
import { useSiteStore, useLive3d, type Section } from '../../store/useSiteStore'
import { SECTIONS, MAX_DEPTH_M } from '../../data/research'
import { scrollToSection } from '../../hooks/useScrollSync'
import { sceneRefs } from '../canvas/sceneRefs'
import { SITE } from '../../data/site'
import { AS_OF_LABEL } from '../../data/derive'
import { t } from '../../data/text'
import { FIELD } from '../../data/robot'

function DepthGauge() {
  const depthM = useSiteStore((s) => s.depthM)
  const pct = Math.min(1, Math.max(0, -depthM / MAX_DEPTH_M))
  const ticks = Array.from({ length: 13 }, (_, i) => i)
  return (
    <div className="card flex flex-col items-center gap-2 px-1 py-3" style={{ width: 62 }}>
      {/* where the page's camera is under the drawn water: a simulation, not a measurement */}
      <span className="text-center font-mono text-[10px] uppercase leading-tight tracking-wide text-[#c3ced6]">{t(FIELD.gauge)}</span>
      <div className="flex items-center gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#c3ced6]" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          {t(FIELD.simulation)}
        </span>
      <div className="relative h-40 w-3 overflow-hidden rounded-full border border-[rgba(147,163,174,0.3)] bg-[#050a1c]">
        <div
          className="absolute inset-x-0 top-0 rounded-full"
          style={{ height: `${pct * 100}%`, background: '#e8654f', transition: 'height 0.25s ease-out' }}
        />
        {ticks.map((tick) => (
          <span key={tick} className="absolute left-0 h-px w-full bg-white/10" style={{ top: `${(tick / 12) * 100}%` }} />
        ))}
      </div>
      </div>
      <span className="whitespace-nowrap font-mono text-xs font-semibold text-white">
        {depthM <= -0.05 ? depthM.toFixed(1) : '0.0'}
        <span className="text-[#aab8c2]"> m</span>
      </span>
    </div>
  )
}

/** Lock reticle over the target. Field Test only, and only in the open middle of the screen. */
function Reticle() {
  const lock = useSiteStore((s) => s.lock)
  const clear = lock.sx > 0.32 && lock.sx < 0.72 && lock.sy > 0.14 && lock.sy < 0.9
  return (
    <AnimatePresence>
      {lock.active && clear && (
        <motion.div
          key="reticle"
          initial={{ opacity: 0, scale: 1.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.4 }}
          transition={{ duration: 0.3 }}
          className="pointer-events-none absolute hidden lg:block"
          style={{ left: `${lock.sx * 100}%`, top: `${lock.sy * 100}%`, transform: 'translate(-50%,-50%)' }}
        >
          <div className="relative h-24 w-24">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="absolute h-5 w-5 border-[#ff2d55]"
                style={{
                  top: i < 2 ? 0 : 'auto',
                  bottom: i >= 2 ? 0 : 'auto',
                  left: i % 2 === 0 ? 0 : 'auto',
                  right: i % 2 === 1 ? 0 : 'auto',
                  borderTopWidth: i < 2 ? 2 : 0,
                  borderBottomWidth: i >= 2 ? 2 : 0,
                  borderLeftWidth: i % 2 === 0 ? 2 : 0,
                  borderRightWidth: i % 2 === 1 ? 2 : 0,
                }}
              />
            ))}
            <Crosshair className="blink absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#ff2d55]" size={18} aria-hidden />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/**
 * Fixed chrome of the Robot page. The header is a solid bar with two rows: the four pages
 * of the site and, smaller, the sections of this page. The only other fixed pieces are
 * the Field Test's instruments, which are simulations and say so: the depth gauge in the
 * page gutter (wide screens) and the lock reticle. The hero stays clear of them: it is
 * the picture Eddie picked (Still C).
 */
export function HudOverlay() {
  const section = useSiteStore((s) => s.section)
  const emitPing = useSiteStore((s) => s.emitPing)
  const live3d = useLive3d()
  const webglOk = useSiteStore((s) => s.webglOk)
  const readMode = useSiteStore((s) => s.readMode)
  const setReadMode = useSiteStore((s) => s.setReadMode)
  const readOn = readMode || !webglOk
  const sectionNav = useRef<HTMLElement>(null)
  const inSandbox = section === 'sandbox'

  const jump = (id: Section) => scrollToSection(id)

  // on phones the section row scrolls sideways: keep the current section in view
  useEffect(() => {
    const nav = sectionNav.current
    const btn = nav?.querySelector<HTMLElement>(`[data-section="${section}"]`)
    if (!nav || !btn || nav.scrollWidth <= nav.clientWidth) return
    nav.scrollTo({ left: btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2, behavior: 'smooth' })
  }, [section])

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-[#0f1519]/92 backdrop-blur-md">
        {/* row 1: logo, the two pages, and the scene controls */}
        <div className="flex h-[56px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-20">
          <div className="flex min-w-0 items-center gap-2 sm:gap-5">
            <button type="button" onClick={() => jump('hero')} className="flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-3 rounded-md" aria-label="Delphylax, top of page">
              <DelphylaxMark size={34} />
              <span className="hidden whitespace-nowrap font-display text-base font-700 tracking-[-0.02em] text-white md:inline">DELPHYLAX</span>
            </button>
            <SiteTabs current="robot" root="./" />
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* the ping is part of the Field Test simulation, so its button shows only there */}
            {live3d && (
              <button
                type="button"
                onClick={() => emitPing(sceneRefs.nose.x, sceneRefs.nose.y, sceneRefs.nose.z)}
                tabIndex={inSandbox ? 0 : -1}
                aria-hidden={!inSandbox}
                style={{ visibility: inSandbox ? 'visible' : 'hidden' }}
                className="btn-primary btn-sm !hidden !min-h-[44px] !px-2.5 sm:!inline-flex sm:!px-3.5" aria-label="Send a simulated sonar ping" title="Simulation: sends a sonar ping through the 3D scene">
                <Radio size={15} aria-hidden />
                <span className="hidden sm:inline">Ping</span>
                <span className="hidden rounded border border-[#0f1519]/40 px-1 font-mono text-[11px] font-normal lg:inline">{t(FIELD.simulation)}</span>
              </button>
            )}
            <span className="chip site-header__facts">
              {t(SITE.factsAsOf)} <time dateTime={SITE.asOf}>{AS_OF_LABEL}</time>
            </span>
            <button
              type="button"
              onClick={() => setReadMode(!readMode)}
              disabled={!webglOk}
              aria-pressed={readOn}
              aria-label="Read mode"
              title={webglOk ? 'Read mode turns the 3D scene off for a fast, text-first page' : 'This device cannot run the 3D scene, so Read mode stays on'}
              className="btn-secondary btn-sm !min-h-[44px] !min-w-[44px] !px-2.5 sm:!px-3.5"
              data-active={readOn}
            >
              <BookOpen size={15} aria-hidden />
              <span className="hidden sm:inline">Read mode</span>
              <span className="hidden font-mono text-xs text-[#aab8c2] sm:inline">{readOn ? 'on' : 'off'}</span>
            </button>
          </div>
        </div>

        {/* row 2: the sections of this page, smaller; it scrolls sideways on phones */}
        <nav ref={sectionNav} className="hide-scrollbar flex h-[44px] items-center gap-0.5 overflow-x-auto border-t border-white/[0.06] px-2 sm:px-5 lg:justify-center" aria-label="Sections of this page">
          {SECTIONS.map((s) => {
            const active = s.id === section
            return (
              <button
                key={s.id}
                type="button"
                data-section={s.id}
                onClick={() => jump(s.id as Section)}
                aria-current={active ? 'true' : undefined}
                className={`relative inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full px-3 text-[0.8125rem] font-medium transition-colors ${active ? 'text-white' : 'text-[#aab8c2] hover:text-white'}`}
              >
                {active && <motion.span layoutId="nav-pill" className="absolute inset-x-0 inset-y-2 rounded-full bg-[rgba(232,101,79,0.24)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{s.label}</span>
              </button>
            )
          })}
        </nav>
      </header>

      {live3d && (
        <div className="pointer-events-none fixed inset-0 z-20">
          {inSandbox && <Reticle />}
          <AnimatePresence>
            {inSandbox && (
              <motion.div key="gauge" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute left-2 top-1/2 hidden -translate-y-1/2 lg:block">
                <DepthGauge />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </>
  )
}
