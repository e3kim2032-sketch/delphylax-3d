import { TALKED_TO } from '../../data/team'
import { t } from '../../data/text'
import { ClaimLine } from './ClaimLine'
import { TextLink } from './links'

type Person = (typeof TALKED_TO.people)[number]

/** true when the data records what they told us or what we changed, not only who they are */
const hasStory = (p: Person) => Boolean(p.told || p.changed || p.link)

/** Who it was: the name, then one line of detail. The same two lines for everyone we talked to. */
function Who({ p }: { p: Person }) {
  return (
    <div className="tm-who">
      <h3 className="font-display text-2xl font-700 leading-snug text-[#f3ede1]">{t(p.who)}</h3>
      <p className="mt-1 text-base text-[#aab8c2]">{t(p.detail)}</p>
    </div>
  )
}

/**
 * A talk that changed the robot, on the page's own ground: who it was, what they told
 * us in large type under its label, then, set in from the left, what we changed because
 * of it, with its proof stamp and the link to the part.
 */
function Visit({ p }: { p: Person }) {
  return (
    <article className="tm-visit">
      <Who p={p} />

      {p.told && (
        <div className="tm-toldblock">
          {p.toldBy && <h4 className="label">{t(p.toldBy)}</h4>}
          <p className="tm-told">{t(p.told)}</p>
        </div>
      )}

      {(p.changed || p.link) && (
        <div className="tm-changed">
          {p.changed && (
            <>
              <h4 className="label">{t(TALKED_TO.changedLabel)}</h4>
              <p className="mt-2 text-xl leading-relaxed text-[#eef3f6]">{t(p.changed)}</p>
              {p.changedClaimId && <ClaimLine id={p.changedClaimId} className="mt-5" />}
            </>
          )}
          {p.link && (
            <TextLink to={p.link.href} className="mt-3" arrow>
              {t(p.link.label)}
            </TextLink>
          )}
        </div>
      )}
    </article>
  )
}

/** Someone we talked to, with nothing recorded beyond who they are: the same two lines, nothing added. */
function Contact({ p }: { p: Person }) {
  return (
    <article className="tm-contact">
      <Who p={p} />
    </article>
  )
}

/**
 * Who we talked to, and what we changed because of it, all on the page's own ground.
 * Everyone's name and detail come first, one under the other; then what we were told and
 * what we changed. In the page's code each talk stays in one piece (who, told, changed),
 * so it reads in that order aloud; the stylesheet only lifts the other names up under
 * the first. A field the data leaves empty draws nothing.
 */
export function TalkedTo() {
  const people = [...TALKED_TO.people.filter(hasStory), ...TALKED_TO.people.filter((p) => !hasStory(p))]
  return (
    <section id="talked" className="sec">
      <h2 className="sec-title max-w-[22ch]">{t(TALKED_TO.headline)}</h2>
      <div className="tm-talks">{people.map((p) => (hasStory(p) ? <Visit key={t(p.who)} p={p} /> : <Contact key={t(p.who)} p={p} />))}</div>
    </section>
  )
}
