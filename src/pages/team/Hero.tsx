import { HERO } from '../../data/robot'
import { TEAM } from '../../data/team'
import { t } from '../../data/text'
import { KnightSpot, useHref } from '../../ui'
import { Scene } from './Scene'

/**
 * The first scene: the headline, one sentence to a line, one line on who we are, and the
 * one boat itself. The picture is the still render the Robot page keeps for Read mode
 * (a plain image file, no 3D), and it always carries its caption: "3D model, not a photo".
 */
export function Hero() {
  const href = useHref()
  const lines = t(TEAM.headline).split(/(?<=[.!?])\s+/)
  const pic = HERO.picture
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
      <figure className="tm-boat" data-lax="-0.07">
        {/* the knight sits on the cabin's roof in the picture (a toy on the model, as on the 3D boat) */}
        <span className="tm-boat__pic">
          <img src={href(pic.file)} alt={t(pic.alt)} width={pic.width} height={pic.height} decoding="async" draggable={false} />
          <KnightSpot className="tm-boat__knight" />
        </span>
        <figcaption>{t(pic.caption)}</figcaption>
      </figure>
    </Scene>
  )
}
