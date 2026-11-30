import { MEMBERS, TEAM, type Member } from '../../data/team'
import { t } from '../../data/text'
import { Mark, PhotoSlot } from '../../ui'
import { FailureLink, TextLink } from './links'

/**
 * One member, as one ruled row of the crew list, on the page's own ground: the name very
 * large, the role, what they own (each line marked with the Pod's fin), and where their
 * work shows on the site as text links. Until there is a real hands-at-work photo, one
 * quiet line says it is coming; nothing is drawn in its place. A member's second try,
 * when there is one, follows in the same row: what went wrong typed plainly, what they
 * changed in coral, and the link to its Journey card. Without one, nothing is drawn.
 */
function MemberRow({ m }: { m: Member }) {
  const s = m.secondTry
  return (
    <article id={m.id} className="tm-member">
      <div className="tm-member__who">
        <h2 className="tm-member__name">{m.name}</h2>
        <p className="tm-member__role">{t(m.role)}</p>
        {m.photo ? (
          <div className="tm-member__photo">
            <PhotoSlot picture={m.photo} slot={TEAM.photoSlot} folder="photos/team/" />
          </div>
        ) : (
          <p className="tm-member__nophoto">{t(TEAM.photoSlot)}</p>
        )}
      </div>

      {m.owns.length > 0 && (
        <div className="tm-member__owns">
          <h3 className="label">{t(TEAM.ownsLabel)}</h3>
          <ul className="tm-owns">
            {m.owns.map((o) => (
              <li key={t(o)}>
                <Mark shape="fin" />
                <span>{t(o)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {m.shows.length > 0 && (
        <div className="tm-member__shows">
          <h3 className="label">{t(TEAM.showsLabel)}</h3>
          <ul className="tm-shows">
            {m.shows.map((link) => (
              <li key={link.href}>
                <TextLink to={link.href}>{t(link.label)}</TextLink>
              </li>
            ))}
          </ul>
        </div>
      )}

      {s && (
        <div className="tm-member__try">
          <h3 className="font-display text-xl font-700 leading-snug text-[#f3ede1]">{t(TEAM.secondTryLabel)}</h3>
          <div>
            <h4 className="label">{t(TEAM.wentWrong)}</h4>
            <p className="mt-2 text-base text-[#eef3f6]">{t(s.wrong)}</p>
          </div>
          <div>
            <h4 className="label">{t(TEAM.changed)}</h4>
            <p className="mt-2 text-base font-medium text-[#ff8a73]">{t(s.changed)}</p>
            {s.failureId && <FailureLink id={s.failureId} className="mt-1" />}
          </div>
        </div>
      )}
    </article>
  )
}

/** The crew list: one ruled row per member, in the order of the data. No frames, no cards. */
export function Members() {
  return (
    <section id="members" className="tm-crew">
      {MEMBERS.map((m) => (
        <MemberRow key={m.id} m={m} />
      ))}
    </section>
  )
}
