import type { ReactNode } from 'react'
import { ArrowRight } from 'lucide-react'
import { useHref } from '../../ui'

/** A link written in the data: resolved from the site root; an outside link opens in a new tab. */
export function DataLink({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  const href = useHref()
  if (/^https?:/.test(to)) {
    return (
      <a className={className} href={href(to)} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    )
  }
  return (
    <a className={className} href={href(to)}>
      {children}
    </a>
  )
}

/**
 * A text link on a line of its own, 44 px tall to tap: the underlined words. `arrow` adds
 * an arrow after them, for the one link that closes a section and leads to another page.
 * The links in a member's list never carry one, so they all look the same.
 */
export function TextLink({ to, children, className = '', arrow = false }: { to: string; children: ReactNode; className?: string; arrow?: boolean }) {
  return (
    <DataLink className={`tm-link ${className}`} to={to}>
      <span>{children}</span>
      {arrow && <ArrowRight size={16} aria-hidden />}
    </DataLink>
  )
}
