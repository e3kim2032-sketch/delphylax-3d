import { CAD_PARTS, CAD_SETS, CAD_SET_ORDER, cadModel } from '../../data/cad'
import { t } from '../../data/text'
import { useLive3d } from '../../store/useSiteStore'
import { fill } from './fill'
import { LABELS } from './labels'
import { useJourney } from './state'

/**
 * The real part files. Eddie supplied the CAD file of every printed part (Dec 4, 2026);
 * each name here puts that part on the 3D stage, drawn from its own file. The parts stand
 * in the sets they were drawn in, with each set's dates. A part with a failure story links
 * to it. In Read mode there is no stage, so the names are plain words.
 */
export function Parts() {
  const { model, showModel } = useJourney()
  const live3d = useLive3d()
  return (
    <section id="parts" className="jr-parts">
      <h2 className="jr-h2">{t(LABELS.partsHead)}</h2>
      <p className="jr-parts__lead">
        {fill(live3d ? LABELS.partsLead : LABELS.partsLeadRead, { n: String(CAD_PARTS.length) })} {t(LABELS.partsWhere)}
      </p>
      {CAD_SET_ORDER.map((set) => (
        <div key={set} className="jr-parts__set">
          <h3>
            {t(CAD_SETS[set].label)} <span>{t(CAD_SETS[set].dates)}</span>
          </h3>
          <ul>
            {CAD_PARTS.filter((p) => p.set === set).map((p) => (
              <li key={p.id}>
                {live3d ? (
                  <button type="button" aria-pressed={model === cadModel(p.id)} onClick={() => showModel(cadModel(p.id))}>
                    {t(p.name)}
                  </button>
                ) : (
                  <span>{t(p.name)}</span>
                )}
                {p.failureId && (
                  <a href={`#f-${p.failureId}`} aria-label={`${t(p.name)}: ${t(LABELS.partStory)}`}>
                    {t(LABELS.partStory)}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
