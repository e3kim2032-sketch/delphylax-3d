import { useContext } from 'react'
import { PageContext } from './root'

/**
 * The site's two own shapes, used where a stock icon would otherwise go. Both are cut from
 * the real Pod CAD model seen from the side (tools/render.html?shot=side), never drawn:
 *   <Mark shape="fin" />  the Pod's dorsal fin, with its real hole
 *   <Mark shape="pod" />  the whole Pod
 * They take the text colour and scale with the font size. Decoration only: aria-hidden.
 */
export function Mark({ shape = 'fin', className = '' }: { shape?: 'fin' | 'pod'; className?: string }) {
  const { root } = useContext(PageContext)
  const url = `url(${root}${shape}-mark.png)`
  return <span aria-hidden className={`mark mark--${shape} ${className}`} style={{ maskImage: url, WebkitMaskImage: url }} />
}
