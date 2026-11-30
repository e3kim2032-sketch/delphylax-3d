import type { Source } from '../data/problem'
import { SITE } from '../data/site'
import { t } from '../data/text'

/** Source links. They always open in a new tab. */
export function SourceLinks({ sources, label }: { sources: Source[]; label?: string }) {
  if (sources.length === 0) return null
  return (
    <span className="sources">
      {label ?? t(sources.length > 1 ? SITE.ui.sources : SITE.ui.source)}:{' '}
      {sources.map((s, i) => (
        <span key={s.href}>
          {i > 0 && ', '}
          <a href={s.href} target="_blank" rel="noopener noreferrer" title={t(SITE.ui.newTab)}>
            {s.label}
          </a>
        </span>
      ))}
    </span>
  )
}
