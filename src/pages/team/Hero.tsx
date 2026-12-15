import { HERO } from '../../data/robot'
import { TEAM } from '../../data/team'
import { t } from '../../data/text'
import { KnightSpot, useHref } from '../../ui'
import { Members } from './Members'
import { Scene } from './Scene'

/**
 * The first screen: the headline, one line on who we are, and the three of us.
 */
export function Hero() {
  const lines = t(TEAM.headline).split(/(?<=[.!?])\s+/)
  return (
    <Scene ground="navy" className="tm-head">
      <div className="tm-head__words">
        <h1 className="page-title">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}{' '}
            </span>
          ))}
        </h1>
        <p className="tm-lead">{t(TEAM.intro)}</p>
      </div>
      <Members />
    </Scene>
  )
}

/**
 * The one boat, under the three of us. The picture is the still render the Robot page
 * keeps for Read mode (a plain image file, no 3D), and it always carries its caption:
 * "3D model, not a photo". The knight sits on the cabin's roof (a toy on the model).
 */
export function Boat() {
  const href = useHref()
  const pic = HERO.picture
  return (
    <section className="tm-scene tm-boatscene" data-ground="navy">
      <figure className="tm-boat" data-lax="-0.07">
        <span className="tm-boat__pic">
          <img src={href(pic.file)} alt={t(pic.alt)} width={pic.width} height={pic.height} decoding="async" draggable={false} loading="lazy" />
          <KnightSpot className="tm-boat__knight" />
        </span>
        <figcaption>{t(pic.caption)}</figcaption>
      </figure>
    </section>
  )
}
