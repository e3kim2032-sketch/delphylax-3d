import { useContext } from 'react'
import { t, type Text } from '../data/text'
import { PageContext } from './root'

/**
 * A real picture, or a tidy "photo coming" slot when there is none. Nothing is ever
 * drawn to fill a gap: pictures come only from files the team supplies.
 */
export function PhotoSlot({ picture, slot, folder = '' }: { picture: { file: string; alt: Text } | null; slot: Text; folder?: string }) {
  const { root } = useContext(PageContext)
  if (!picture) {
    return (
      <div className="photo-slot" role="img" aria-label={t(slot)}>
        <span>{t(slot)}</span>
      </div>
    )
  }
  return <img className="photo" src={`${root}${folder}${picture.file}`} alt={t(picture.alt)} loading="lazy" decoding="async" />
}
