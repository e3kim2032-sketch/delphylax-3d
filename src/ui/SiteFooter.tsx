import { SITE } from '../data/site'
import { t } from '../data/text'
import { AS_OF_LABEL } from '../data/derive'
import { Mark } from './Mark'

/** The footer: who built it, for what, and the date the facts were last checked. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p className="site-footer__by">
        <Mark shape="fin" />
        {t(SITE.footer)}
      </p>
      <p>{t(SITE.footerAsOf).replace('{date}', AS_OF_LABEL)}</p>
    </footer>
  )
}
