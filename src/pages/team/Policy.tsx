import { POLICY, TEAM } from '../../data/team'
import { t } from '../../data/text'
import { Fold, SourceLinks } from '../../ui'
import { ClaimLine } from './ClaimLine'
import { Scene } from './Scene'

/**
 * Minnie's block: the question as the scene's statement, the four steps of a pilot (a
 * sequence, so numbered) with their stamp, and who buys rescue equipment folded under it.
 */
export function Policy() {
  return (
    <Scene id="policy" ground="navy" className="tm-block">
      <p className="tm-small">
        {t(TEAM.by)} <b>{POLICY.by}</b>
      </p>
      <h2 className="tm-say">{t(POLICY.headline)}</h2>
      <h3 className="tm-small tm-pilot__label">{t(POLICY.pilotLabel)}</h3>
      <ol className="tm-pilot">
        {POLICY.pilot.map((step) => (
          <li key={t(step)}>{t(step)}</li>
        ))}
      </ol>
      <ClaimLine id={POLICY.claimId} />
      <Fold label={t(POLICY.buyersLabel)}>
        <div className="tm-prose">
          <p>{t(POLICY.buyers)}</p>
          <p>
            <SourceLinks sources={[POLICY.source]} />
          </p>
        </div>
      </Fold>
    </Scene>
  )
}
