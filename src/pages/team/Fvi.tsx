import { FVI, TEAM } from '../../data/team'
import { t } from '../../data/text'
import { Fold, SourceLinks } from '../../ui'
import { ClaimLine } from './ClaimLine'
import { Scene } from './Scene'

/** Luna's block: the question it answers as the scene's statement, its stamp, and the explanation folded under it. */
export function Fvi() {
  return (
    <Scene id="fvi" ground="paper" className="tm-block">
      <p className="tm-small">
        {t(TEAM.by)} <b>{FVI.by}</b>
      </p>
      <h2 className="tm-say">{t(FVI.headline)}</h2>
      <ClaimLine id={FVI.claimId} />
      <Fold>
        <div className="tm-prose">
          <p>{t(FVI.what)}</p>
          <p>{t(FVI.inputs)}</p>
          <p>{t(FVI.use)}</p>
          <p>
            <SourceLinks sources={[FVI.source]} />
          </p>
        </div>
      </Fold>
    </Scene>
  )
}
