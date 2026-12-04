import { claim } from '../../data/derive'
import { t } from '../../data/text'
import { ClaimStamp } from '../../ui'

/** A claim's stamp from status.ts with its evidence sentence beside it. It takes the ink of the scene it is in. */
export function ClaimLine({ id, size, className = '' }: { id: string; size?: 'small' | 'normal' | 'big'; className?: string }) {
  return (
    <div className={`tm-claim ${className}`}>
      <ClaimStamp id={id} size={size} />
      <p>{t(claim(id).evidence)}</p>
    </div>
  )
}
