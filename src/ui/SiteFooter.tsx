import { SITE } from '../data/site'
import { t } from '../data/text'
import { Mark } from './Mark'

/** The footer: who built it, and for what. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="site-footer__by">
        <Mark shape="fin" />
        {t(SITE.footer)}
      </p>
    </footer>
  )
}
