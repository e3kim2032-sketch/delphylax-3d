import { JOURNEY, type Chapter } from '../../data/journey'
import { t } from '../../data/text'
import { SourceLinks, useHref } from '../../ui'

/** a chapter's one picture: an image with what it is said under it, or a sourced figure set large */
function Picture({ chapter }: { chapter: Chapter }) {
  const href = useHref()
  const p = chapter.picture
  if (p.kind === 'figure') {
    return (
      <figure className="jr-figure">
        <p className="jr-figure__n" aria-hidden>
          {p.value}
        </p>
        <figcaption>
          <span className="sr-only">{p.value} </span>
          {t(p.label)} <span className="jr-figure__src"><SourceLinks sources={p.sources} /></span>
        </figcaption>
      </figure>
    )
  }
  return (
    <figure className="jr-photo">
      <img className="photo" src={href(p.file)} alt={t(p.alt)} width={p.width} height={p.height} loading="lazy" decoding="async" draggable={false} />
      <figcaption>{t(p.caption)}</figcaption>
    </figure>
  )
}

/**
 * How the design got here: four chapters on a rail down the left, oldest first. Each has
 * its number in the gutter, its name, one picture, two or three sentences and what it
 * taught us. The newest (Delphylax) has the coral node.
 */
export function Timeline() {
  return (
    <section id="timeline" className="jr-timeline" aria-label={t(JOURNEY.headline)}>
      <div className="jr-rail">
        {JOURNEY.chapters.map((c, i) => (
          <section key={c.id} id={`c-${c.id}`} className="jr-version jr-chapter" data-latest={i === JOURNEY.chapters.length - 1} aria-labelledby={`c-${c.id}-name`}>
            <div className="jr-version__head">
              <h2 id={`c-${c.id}-name`} className="jr-version__name">
                {t(c.name)}
              </h2>
              <div className="jr-version__when" data-kind="date" aria-hidden>
                <span>{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="jr-version__body">
                <Picture chapter={c} />
                <p className="jr-version__was">{t(c.text)}</p>
                <dl className="jr-ended">
                  <dt>{t(JOURNEY.learned)}</dt>
                  <dd>{t(c.learned)}</dd>
                </dl>
              </div>
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
