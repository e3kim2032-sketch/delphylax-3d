import { PROBLEM } from '../../data/problem'
import { t } from '../../data/text'
import { SourceLinks } from '../../ui'
import { SectionShell } from '../../components/ui/primitives'
import { SectionHead } from './SectionHead'
import { LABELS } from './labels'
import './sections.css'

/**
 * The problem, set as type on the water, with no card anywhere. The camera is under the
 * hulls here and the boat hangs top right, so that corner stays clear.
 *
 * Two sourced floods stand large and unequal on the left (Seoul first, Osong stepped in
 * under it); on the right, in large type, why rescuers cannot see, and what Delphylax is
 * built for. (The record rain is the film's opening; Read mode shows it in the hero.)
 */
export function Problem() {
  const floods = PROBLEM.stats.slice(1)
  return (
    <SectionShell id="problem">
      <div className="rb-problem rb-ground pointer-events-auto w-full max-w-7xl">
        <SectionHead text={t(PROBLEM.headline)} accent={LABELS.accent.problem} className="max-w-[36rem] lg:!text-[3.3rem]" />

        <div className="rb-problem__top">
          <div>
            {floods.map((flood, i) => (
              <div key={flood.value} className={`rb-figure ${i === 0 ? 'rb-figure--record' : 'rb-figure--lives'}`}>
                <div className="rb-figure__n" aria-hidden>
                  {flood.value}
                </div>
                <div>
                  <p>
                    <span className="sr-only">{flood.value} </span>
                    {t(flood.label)}
                  </p>
                  <p className="rb-figure__src">
                    <SourceLinks sources={flood.sources} />
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="rb-problem__said">
            <p className="rb-problem__text">{t(PROBLEM.why)}</p>
            <p className="rb-problem__limit">{t(PROBLEM.limit)}</p>
          </div>
        </div>
      </div>
    </SectionShell>
  )
}
