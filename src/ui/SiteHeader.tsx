import { useContext, type ReactNode } from 'react'
import { SITE } from '../data/site'
import { AS_OF_LABEL } from '../data/derive'
import { t } from '../data/text'
import { SiteTabs } from '../components/ui/SiteTabs'
import { PageContext } from './root'

/**
 * The fixed bar at the top of Journey, Materials and Team: the logo, the four tabs, and
 * whatever controls the page adds on the right. It is the same bar as the first row of
 * the Robot page's header (src/components/hud/HudOverlay.tsx).
 */
export function SiteHeader({ actions }: { actions?: ReactNode }) {
  const { id, root } = useContext(PageContext)
  return (
    <header className="site-header">
      <div className="site-header__row">
        <div className="site-header__left">
          <a className="site-header__brand" href={root} aria-label={t(SITE.ui.brand)}>
            {/* the path is built from the page's own root, so it loads on every page of the built site */}
            <img src={`${root}logo.png`} alt="" width={35} height={34} draggable={false} style={{ height: 34, width: 'auto', display: 'block' }} />
            <span>{SITE.name.toUpperCase()}</span>
          </a>
          <SiteTabs current={id} root={root} label={t(SITE.ui.pages)} />
        </div>
        <div className="site-header__actions">
          <span className="chip site-header__facts">
            {t(SITE.factsAsOf)} <time dateTime={SITE.asOf}>{AS_OF_LABEL}</time>
          </span>
          {actions}
        </div>
      </div>
    </header>
  )
}
