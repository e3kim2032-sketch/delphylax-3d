import { TABS, type PageId } from '../../data/site'
import { t } from '../../data/text'

export type SitePage = PageId

/**
 * The four pages of the site: Robot, Journey, Materials, Team. `root` is the relative
 * path back to the site root ("./" on the Robot page, "../" elsewhere), so the links work
 * wherever the site is hosted, including under /delphylax-3d/ on GitHub Pages.
 */
export function SiteTabs({ current, root, className = '', label = 'Pages' }: { current: SitePage; root: string; className?: string; label?: string }) {
  return (
    <nav aria-label={label} className={`site-tabs ${className}`}>
      {TABS.map((p) => (
        <a key={p.id} href={`${root}${p.path}`} className="site-tab" aria-current={p.id === current ? 'page' : undefined}>
          {t(p.label)}
        </a>
      ))}
    </nav>
  )
}
