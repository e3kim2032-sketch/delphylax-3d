import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { SITE } from '../data/site'
import { t } from '../data/text'

/**
 * SHOW LESS AT ONCE. A fold keeps the detail of a section off the screen until the reader
 * asks for it: one line to open it, and the same words, numbers and stamps inside as
 * before. Nothing is cut. While it is closed its content is out of reach of the keyboard
 * and of screen readers' browse order (`inert`); the button says whether it is open.
 * A link to an anchor inside a closed fold opens it.
 */
export function Fold({ label, children, className = '' }: { label?: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const body = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const check = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1))
      const target = hash ? document.getElementById(hash) : null
      if (target && body.current?.contains(target)) setOpen(true)
    }
    check()
    window.addEventListener('hashchange', check)
    return () => window.removeEventListener('hashchange', check)
  }, [])
  return (
    <div className={`fold ${className}`} data-open={open}>
      <button type="button" className="fold__btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        <span>{open ? t(SITE.ui.less) : (label ?? t(SITE.ui.more))}</span>
        <span className="fold__sign" aria-hidden />
      </button>
      <div className="fold__body" id={id} ref={body} inert={!open}>
        <div className="fold__in">{children}</div>
      </div>
    </div>
  )
}
