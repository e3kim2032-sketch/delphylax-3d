import { failure } from '../../data/derive'
import { t } from '../../data/text'
import { failureAnchor, useHref } from '../../ui'

/**
 * Links to failure cards on the Journey page, one per id, each named by the failure's
 * title. With `withFix`, the failure's fix is printed under its link when it has one, so
 * the page names both what broke and how it was fixed. No ids draws nothing.
 */
export function FailureLinks({ ids, className = '', withFix = false }: { ids: string[]; className?: string; withFix?: boolean }) {
  const href = useHref()
  if (ids.length === 0) return null
  return (
    <ul className={`rb-fail ${className}`}>
      {ids.map((id) => {
        const f = failure(id)
        return (
          <li key={id}>
            <a className="link" href={href(failureAnchor(id))}>
              {t(f.title)}
            </a>
            {withFix && f.fix && <p className="rb-fix">{t(f.fix)}</p>}
          </li>
        )
      })}
    </ul>
  )
}
