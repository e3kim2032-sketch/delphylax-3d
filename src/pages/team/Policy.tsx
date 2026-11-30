import { POLICY, TEAM } from '../../data/team'
import { t } from '../../data/text'
import { SourceLinks } from '../../ui'
import { ClaimLine } from './ClaimLine'

/**
 * Minnie's block: who buys rescue equipment as one short text, then the steps of a pilot
 * as a numbered, ruled list across the full width, headed by the stamp that says where
 * the pilot stands. Who wrote it is a plain line under the headline, not a tag above it.
 */
export function Policy() {
  return (
    <section id="policy" className="sec">
      <h2 className="sec-title text-balance">{t(POLICY.headline)}</h2>
      <p className="tm-by">
        {t(TEAM.by)} <b>{POLICY.by}</b>
      </p>

      <div className="tm-buyers">
        <h3 className="font-display text-xl font-700 leading-snug text-[#f3ede1]">{t(POLICY.buyersLabel)}</h3>
        <div>
          <p className="text-lg leading-relaxed text-[#eef3f6]">{t(POLICY.buyers)}</p>
          <div className="mt-4">
            <SourceLinks sources={[POLICY.source]} />
          </div>
        </div>
      </div>

      <div className="tm-pilot-head">
        <h3 className="font-display text-xl font-700 leading-snug text-[#f3ede1]">{t(POLICY.pilotLabel)}</h3>
        <ClaimLine id={POLICY.claimId} size="big" />
      </div>
      <ol className="tm-pilot">
        {POLICY.pilot.map((step) => (
          <li key={t(step)}>{t(step)}</li>
        ))}
      </ol>
    </section>
  )
}
