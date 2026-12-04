import { TALKED_TO } from '../../data/team'
import { t } from '../../data/text'
import { ClaimLine } from './ClaimLine'
import { TextLink } from './links'
import { Scene } from './Scene'

type Person = (typeof TALKED_TO.people)[number]

/** a person with something to tell gets the scene; one we only met is named at its foot */
const hasStory = (p: Person) => Boolean(p.told || p.changed || p.link)

/**
 * Who we talked to. What the firefighters told us is the one large statement of the
 * scene, in the interview's own wording and under its own label; what we changed because
 * of it follows, with its stamp. Nothing here is set as a quotation.
 */
export function TalkedTo() {
  const told = TALKED_TO.people.filter(hasStory)
  const met = TALKED_TO.people.filter((p) => !hasStory(p))
  return (
    <Scene id="talked" ground="coral" className="tm-talk">
      <h2 className="tm-talk__title">{t(TALKED_TO.headline)}</h2>
      {told.map((p) => (
        <article className="tm-visit" key={t(p.who)}>
          {p.told && (
            <div>
              <h3 className="tm-small">
                {p.toldBy && <>{t(p.toldBy)} </>}
                <span className="tm-visit__who">
                  {t(p.who)}, {t(p.detail)}
                </span>
              </h3>
              <p className="tm-say" data-lax="0.03">
                {t(p.told)}
              </p>
            </div>
          )}
          {(p.changed || p.link) && (
            <div className="tm-visit__changed">
              {p.changed && (
                <>
                  <h3 className="tm-small">{t(TALKED_TO.changedLabel)}</h3>
                  <p className="tm-visit__what">{t(p.changed)}</p>
                  {p.changedClaimId && <ClaimLine id={p.changedClaimId} />}
                </>
              )}
              {p.link && (
                <TextLink to={p.link.href} arrow>
                  {t(p.link.label)}
                </TextLink>
              )}
            </div>
          )}
        </article>
      ))}
      {met.length > 0 && (
        <ul className="tm-met">
          {met.map((p) => (
            <li key={t(p.who)}>
              <b>{t(p.who)}</b> {t(p.detail)}
            </li>
          ))}
        </ul>
      )}
    </Scene>
  )
}
