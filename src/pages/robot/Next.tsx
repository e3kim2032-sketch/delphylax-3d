import { ArrowRight } from 'lucide-react'
import { NEXT } from '../../data/robot'
import { TABS } from '../../data/site'
import { t } from '../../data/text'
import { useHref } from '../../ui'
import './sections.css'

/**
 * What's next: the last section, one coral band across the whole window under a clear
 * view of the boat. Its headline, the four things not built yet (no dates), and the way on
 * to how the design got here.
 */
export function Next() {
  const href = useHref()
  return (
    <section id="next" className="rb-next">
      <div className="rb-next__band">
        <div className="rb-next__in">
          <h2>
            <span className="rb-next__total">{t(NEXT.headline)}</span>
          </h2>
          <ul className="rb-next__list">
            {NEXT.items.map((item) => (
              <li key={t(item.name)}>
                <b>{t(item.name)}.</b> {t(item.text)}
              </li>
            ))}
          </ul>
          <div className="rb-next__foot">
            <ul>
              <li>
                <a className="link" href={href('journey/')}>
                  {t(NEXT.journeyLink)} <ArrowRight size={16} aria-hidden />
                </a>
              </li>
              {TABS.filter((p) => p.id === 'materials' || p.id === 'team').map((p) => (
                <li key={p.id}>
                  <a className="link" href={href(p.path)}>
                    {t(p.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
