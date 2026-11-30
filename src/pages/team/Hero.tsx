import { HERO } from '../../data/robot'
import { TEAM } from '../../data/team'
import { t } from '../../data/text'
import { useHref } from '../../ui'

/**
 * The top of the page: the headline, one sentence to a line with the last one in coral,
 * one line on who we are and what the boat is for, and the one boat itself. The picture
 * is the still render the Robot page keeps for Read mode (a plain image file, no 3D),
 * and it always carries its caption: "3D model, not a photo".
 */
export function Hero() {
  const href = useHref()
  const lines = t(TEAM.headline).split(/(?<=[.!?])\s+/)
  const pic = HERO.picture
  return (
    <header className="grid items-center gap-x-12 gap-y-7 lg:grid-cols-12">
      <div className="lg:col-span-7">
        <h1 className="page-title">
          {lines.map((line, i) =>
            lines.length > 1 && i === lines.length - 1 ? (
              <em key={line} className="block">
                {line}
              </em>
            ) : (
              <span key={line} className="block">
                {line}{' '}
              </span>
            ),
          )}
        </h1>
        <p className="page-lead">{t(TEAM.intro)}</p>
      </div>

      <figure className="tm-boat lg:col-span-5">
        <img src={href(pic.file)} alt={t(pic.alt)} width={pic.width} height={pic.height} decoding="async" draggable={false} />
        <figcaption>{t(pic.caption)}</figcaption>
      </figure>
    </header>
  )
}
