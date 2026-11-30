import { claim } from '../../data/derive'
import { t } from '../../data/text'
import { ClaimStamp } from '../../ui'

/** A claim's proof stamp (word and date) with its one line of evidence beside it, both from status.ts. */
export function ClaimLine({ id, size, className = '' }: { id: string; size?: 'small' | 'normal' | 'big'; className?: string }) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="flex-none">
        <ClaimStamp id={id} size={size} />
      </span>
      <p className="min-w-0 text-base leading-snug text-[#c3ced6]">{t(claim(id).evidence)}</p>
    </div>
  )
}
