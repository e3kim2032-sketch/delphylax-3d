import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import { DelphylaxMark } from '../ui/DelphylaxLogo'
import { MenuButton } from '../../ui/Menu'
import { lockScroll } from '../../hooks/useScrollSync'
import { useSiteStore, type Section } from '../../store/useSiteStore'
import { SECTIONS } from '../../data/research'
import { scrollToSection } from '../../hooks/useScrollSync'

/**
 * Fixed chrome of the Robot page. The header is a solid bar with two rows: the logo, Read
 * mode and the menu, and, smaller, the chapters of this page.
 */
export function HudOverlay() {
  const section = useSiteStore((s) => s.section)
  const webglOk = useSiteStore((s) => s.webglOk)
  const readMode = useSiteStore((s) => s.readMode)
  const setReadMode = useSiteStore((s) => s.setReadMode)
  const readOn = readMode || !webglOk
  const sectionNav = useRef<HTMLElement>(null)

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
      <header className="hud-header fixed inset-x-0 top-0 z-30 border-b border-white/10 bg-[#0f1519]/92 backdrop-blur-md">
        {/* row 1: logo, the two pages, and the scene controls */}
        <div className="flex h-[56px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:px-20">
          <div className="flex min-w-0 items-center gap-2 sm:gap-5">
            <button type="button" onClick={() => jump('hero')} className="flex min-h-[44px] min-w-[44px] shrink-0 items-center gap-3 rounded-md" aria-label="Delphylax, top of page">
              <DelphylaxMark size={34} />
              <span className="site-wordmark hidden md:inline">DELPHYLAX</span>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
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
              <span className="hidden text-[0.8125rem] font-normal text-[#aab8c2] sm:inline">{readOn ? 'on' : 'off'}</span>
            </button>
            <MenuButton onOpenChange={lockScroll} />
          </div>
        </div>

        {/* row 2: the sections of this page, smaller; it scrolls sideways on phones */}
        <nav ref={sectionNav} className="hud-sections hide-scrollbar flex h-[44px] items-center gap-0.5 overflow-x-auto px-2 sm:px-5 lg:justify-center" aria-label="Sections of this page">
          {SECTIONS.map((s) => {
            const active = s.id === section
            return (
              <button
                key={s.id}
                type="button"
                data-section={s.id}
                onClick={() => jump(s.id as Section)}
                aria-current={active ? 'true' : undefined}
                className={`relative inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-3 text-[0.875rem] font-medium transition-colors ${active ? 'text-white' : 'text-[#aab8c2] hover:text-white'}`}
              >
                {active && <motion.span layoutId="nav-pill" className="hud-sections__mark" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <span className="relative">{s.label}</span>
              </button>
            )
          })}
        </nav>
      </header>

    </>
  )
}
