import { useContext, useRef } from 'react'
import type * as THREE from 'three'
import type { PartId } from '../data/research'
import { STAGE_LOOK } from './look'
import { Stage, FloatingBoat, Halos, PodAlone, CadAlone } from './Stage'
import { PageContext } from '../ui/root'
import { KnightCrew } from './KnightCrew'

/**
 * The boat on its own small stage, with one part ringed. The Journey page puts it beside
 * the failure list: choosing a failure passes that failure's part here, the ring moves to
 * it and the view turns to show it. `part` null rings nothing. The reader can drag to
 * turn the boat. With reduced motion nothing drifts or pulses.
 *
 * It fills its parent, which must be positioned and have a height. Load it lazily
 * (`lazy(() => import('../../three/BoatStage'))`) so three.js arrives after the text.
 */

/**
 * The angle around the boat from which each part shows best (0 = from the Pod's side,
 * the bow to the right; about 2.6 = from the other side). The parts inside the cabin are
 * shown from the far side, where the Pod on the deck does not sit in front of them.
 */
const VIEW: Partial<Record<PartId, number>> = {
  thrusters: -0.75,
  escs: -2.5,
  hulls: 0.8,
  sensors: 0.8,
  pod: 0.45,
  deck: 0.15,
  box: 2.55,
  esp32: 2.55,
  battery: 2.55,
}

const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * `model`: the whole boat (the default), the Pod on its own from its CAD file, one of the
 * printed parts ("cad/pipe-saddle.stl", a file in public/models/cad), or the CAD file of
 * an old version (a file name in public/models/versions).
 */
export default function BoatStage({ part, model = 'boat' }: { part: PartId | null; model?: string }) {
  const boat = useRef<THREE.Group>(null)
  const { root } = useContext(PageContext)
  return (
    <Stage look={STAGE_LOOK} className="absolute inset-0" orbit turnTo={model === 'boat' && part ? (VIEW[part] ?? null) : null} still={REDUCED}>
      {model === 'pod' ? (
        <PodAlone still={REDUCED} root={root} />
      ) : model !== 'boat' ? (
        <CadAlone key={model} url={`${root}models/${model.includes('/') ? model : `versions/${model}`}`} still={REDUCED} />
      ) : (
        <>
          <FloatingBoat boatRef={boat} still={REDUCED} root={root} />
          <Halos part={part} boat={boat} still={REDUCED} />
          {/* the knight plays on the roof; once a failure is chosen it sits still, out of the ring's way */}
          <KnightCrew boat={boat} cue={() => ({ act: part ? 'rest' : 'patrol' })} still={REDUCED} />
        </>
      )}
    </Stage>
  )
}
