import { FVI, TEAM } from '../../data/team'
import { t } from '../../data/text'
import { SourceLinks } from '../../ui'
import { ClaimLine } from './ClaimLine'

/**
 * Luna's block, as two columns of text on the page's own ground: what the Flood
 * Vulnerability Index is and what goes into it on the left; where the program stands
 * (its stamp) and how it would be used on the right. Who wrote it is a plain line under
 * the headline, not a tag above it.
 */
export function Fvi() {
  return (
    <section id="fvi" className="sec">
      <h2 className="sec-title text-balance">{t(FVI.headline)}</h2>
      <p className="tm-by">
        {t(TEAM.by)} <b>{FVI.by}</b>
      </p>

      <div className="mt-8 grid items-start gap-x-16 gap-y-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        {/* the stamp heads the right column: its top is level with the first line of the left column */}
        <ClaimLine id={FVI.claimId} size="big" className="lg:col-start-2 lg:row-start-1" />

        <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <p className="text-lg leading-relaxed text-[#eef3f6]">{t(FVI.what)}</p>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-[#d7dde3]">{t(FVI.inputs)}</p>
        </div>
        <div className="lg:col-start-2 lg:row-start-2">
          <p className="text-[1.0625rem] leading-relaxed text-[#eef3f6]">{t(FVI.use)}</p>
          <div className="mt-5">
            <SourceLinks sources={[FVI.source]} />
          </div>
        </div>
      </div>
    </section>
  )
}
