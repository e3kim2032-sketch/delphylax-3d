import { Fragment } from 'react'
import { SITE } from '../../data/site'
import { failureCounterText } from '../../data/derive'
import { t } from '../../data/text'
import { Mark } from '../../ui'

/**
 * The ribbon under the hero: one coral band, with the page's own facts running across it
 * in the headline face. It drifts on its own and runs faster with the scroll
 * (src/motion/engine.ts). Every word on it is already said, and stamped, elsewhere on the
 * page, so the ribbon is hidden from screen readers; with reduced motion it stands still.
 * The mark between the items is the Pod's own fin (src/ui/Mark.tsx).
 */
export function Ribbon() {
  const items = [SITE.name, t(SITE.kind), failureCounterText(), t(SITE.builtBy), ...SITE.competitions]
  const run = (k: number) => (
    <span className="ribbon__run" key={k}>
      {items.map((s) => (
        <Fragment key={s}>
          <span>{s}</span>
          <Mark shape="fin" />
        </Fragment>
      ))}
    </span>
  )
  return (
    <div className="ribbon" aria-hidden>
      <div className="ribbon__track" data-marquee>
        {run(0)}
        {run(1)}
      </div>
    </div>
  )
}
