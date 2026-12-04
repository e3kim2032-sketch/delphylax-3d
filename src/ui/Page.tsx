import { useEffect, type ReactNode } from 'react'
import { SITE, type PageId } from '../data/site'
import { t } from '../data/text'
import { PageContext, rootFor } from './root'
import { SiteHeader } from './SiteHeader'
import { SiteFooter } from './SiteFooter'
import '../index.css'
import './navy.css'
import { usePageMotion } from '../motion/usePageMotion'

/**
 * The shell of Journey, Materials and Team, in the site's navy and coral design: skip
 * link, the still backdrop, the fixed header with the four tabs, the page's own content,
 * the footer. (The Robot page has its own shell, because the 3D scene sits behind it.)
 *
 * `actions` are extra controls for the right of the header (Journey's Read mode button).
 * `bare` leaves the content unwrapped, for a page that lays out its own full-width grid.
 */
export function Page({ id, children, actions, bare = false }: { id: PageId; children: ReactNode; actions?: ReactNode; bare?: boolean }) {
  // A link from another page to an anchor here ("materials/#m-battery") reaches the page
  // before React has drawn it, so the browser finds nothing to jump to. Once the page is
  // drawn, go to the anchor again: the line lands under the header and becomes the :target.
  useEffect(() => {
    const hash = window.location.hash
    if (hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)))) window.location.replace(hash)
  }, [])
  usePageMotion()
  return (
    <PageContext.Provider value={{ id, root: rootFor(id) }}>
      <a className="skip-link" href="#main">
        {t(SITE.ui.skip)}
      </a>
      <div className="page-bg" aria-hidden />
      <SiteHeader actions={actions} />
      <main id="main" className={bare ? 'relative z-10' : 'page-main'} data-page={id}>
        {children}
      </main>
      <SiteFooter />
    </PageContext.Provider>
  )
}
