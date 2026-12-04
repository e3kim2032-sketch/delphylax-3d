import type { ReactNode } from 'react'

/**
 * ONE SCREEN, ONE THING. A scene is a full-window band of one flat colour (navy, coral or
 * paper) that holds one statement and, at most, one picture. The Team page is a run of
 * them. Text inside takes the scene's ink, so the same parts read on any ground.
 */
export function Scene({ id, ground, className = '', children }: { id?: string; ground: 'navy' | 'coral' | 'paper'; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`tm-scene ${className}`} data-ground={ground}>
      {children}
    </section>
  )
}
