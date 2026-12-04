import { MEMBERS, TEAM, type Member } from '../../data/team'
import { t } from '../../data/text'
import { PhotoSlot } from '../../ui'
import { FailureLink, TextLink } from './links'
import { Scene } from './Scene'

/** each member's scene has its own ground, so the three read as three people, not three rows */
const GROUND: ('coral' | 'paper' | 'navy')[] = ['coral', 'paper', 'navy']

/**
 * One member, one scene: the name as large as the window allows, the role, and their
 * photo (a real photo Eddie supplies; until then a frame that says one is coming, and
 * nothing drawn in it). What they own and where their work shows are short lines under
 * the name. A second try, when there is one, follows in the same scene.
 */
function MemberScene({ m, i }: { m: Member; i: number }) {
  const s = m.secondTry
  return (
    <Scene id={m.id} ground={GROUND[i % GROUND.length]} className="tm-member" >
      <h2 className="tm-member__name" data-lax="0.05">
        {m.name}
      </h2>
      <div className="tm-member__row" data-side={i % 2 === 0 ? 'right' : 'left'}>
        <div className="tm-member__facts">
          <p className="tm-member__role">{t(m.role)}</p>
          {m.owns.length > 0 && (
            <div>
              <h3 className="tm-small">{t(TEAM.ownsLabel)}</h3>
              <ul className="tm-owns">
                {m.owns.map((o) => (
                  <li key={t(o)}>{t(o)}</li>
                ))}
              </ul>
            </div>
          )}
          {m.shows.length > 0 && (
            <div>
              <h3 className="tm-small">{t(TEAM.showsLabel)}</h3>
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
              <h3 className="tm-small">{t(TEAM.secondTryLabel)}</h3>
              <p>
                <b>{t(TEAM.wentWrong)}.</b> {t(s.wrong)}
              </p>
              <p>
                <b>{t(TEAM.changed)}.</b> {t(s.changed)}
              </p>
              {s.failureId && <FailureLink id={s.failureId} />}
            </div>
          )}
        </div>
        <div className="tm-member__photo" data-lax="-0.06">
          <PhotoSlot picture={m.photo} slot={TEAM.photoSlot} folder="photos/team/" />
        </div>
      </div>
    </Scene>
  )
}

/** The crew: one scene per member, in the order of the data. */
export function Members() {
  return (
    <>
      {MEMBERS.map((m, i) => (
        <MemberScene key={m.id} m={m} i={i} />
      ))}
    </>
  )
}
