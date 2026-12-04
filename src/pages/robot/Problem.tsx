import { PROBLEM } from '../../data/problem'
import { t } from '../../data/text'
import { Fold, SourceLinks } from '../../ui'
import { SectionShell } from '../../components/ui/primitives'
import { SectionHead } from './SectionHead'
import { LABELS } from './labels'
import './sections.css'

/**
 * The problem, set as type on the water, with no card anywhere. The camera is under the
 * hulls here and the boat hangs top right, so that corner stays clear.
 *
 * The two sourced numbers stand large and unequal on the left (the record first, the
 * lives lost stepped in under it); what the reports said is large type on the right, with
 * its note and the team's own sentence. The three floods are one dated list, all on show
 * at once, and the honest limit comes last.
 */
export function Problem() {
  const [record, lives] = PROBLEM.stats
  return (
    <SectionShell id="problem">
      <div className="rb-problem rb-ground pointer-events-auto w-full max-w-7xl">
        <SectionHead text={t(PROBLEM.headline)} accent={LABELS.accent.problem} className="max-w-[36rem] lg:!text-[3.3rem]" />

        <div className="rb-problem__top">
          <div>
            <div className="rb-figure rb-figure--record">
              <div className="rb-figure__n" aria-hidden>
                {record.value}
              </div>
              <div>
                <p>
                  <span className="sr-only">{record.value} </span>
                  {t(record.label)}
                </p>
                <p className="rb-figure__src">
                  <SourceLinks sources={record.sources} />
                </p>
              </div>
            </div>
            <div className="rb-figure rb-figure--lives">
              <div className="rb-figure__n" aria-hidden>
                {lives.value}
              </div>
              <div>
                <p>
                  <span className="sr-only">{lives.value} </span>
                  {t(lives.label)}
                </p>
                <p className="rb-figure__src">
                  <SourceLinks sources={lives.sources} />
                </p>
              </div>
            </div>
          </div>

          <div className="rb-problem__said">
            <p className="rb-problem__text">{t(PROBLEM.text)}</p>
            <p className="rb-problem__note">{t(PROBLEM.textNote)}</p>
          </div>
        </div>

        {/* the three floods are kept, folded under their own heading: less on screen at once */}
        <Fold label={t(PROBLEM.floodsLabel)}>
          <p className="rb-problem__why">{t(PROBLEM.why)}</p>
          <ol className="rb-floods">
            {PROBLEM.floods.map((flood) => (
              <li key={t(flood.date)}>
                <time>{t(flood.date)}</time>
                <h4>{t(flood.place)}</h4>
                <div>
                  <p>{t(flood.what)}</p>
                  <p className="rb-floods__src">
                    <SourceLinks sources={flood.sources} />
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="rb-problem__limit">{t(PROBLEM.limit)}</p>
        </Fold>
      </div>
    </SectionShell>
  )
}
