import { MEMBERS } from '../../data/team'
import { t } from '../../data/text'
import { useHref } from '../../ui'

/**
 * The three of us, side by side: a photo, the name and the role, nothing else (Eddie,
 * Dec 15, 2026). A member whose photo has not come yet shows the first letter of the name
 * in a coral circle of the same size; the real photo takes its place when Eddie adds it.
 * The three drift together against the scroll (the page's one motion loop,
 * src/motion/engine.ts), so they stay in line.
 */

export function Members() {
  const href = useHref()
  return (
    <ul className="tm-crew" data-lax="0.05">
      {MEMBERS.map((m) => (
        <li key={m.id} id={m.id} className="tm-crew__one">
          {m.photo ? (
            <img className="tm-crew__face" src={href(`photos/team/${m.photo.file}`)} alt={t(m.photo.alt)} width={m.photo.size} height={m.photo.size} decoding="async" draggable={false} />
          ) : (
            <span className="tm-crew__face tm-crew__face--letter" aria-hidden>
              {m.name.slice(0, 1)}
            </span>
          )}
          <div>
            <h2 className="tm-crew__name">{m.name}</h2>
            <p className="tm-crew__role">{t(m.role)}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
