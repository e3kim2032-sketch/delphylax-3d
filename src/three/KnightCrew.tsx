import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOAT_S } from '../components/canvas/DelphylaxModel'
import { makeActor, type Act } from '../ui/knight/actor'

/**
 * The knight aboard the 3D boat (src/ui/knight/actor.ts says what it does there). It is
 * added to the boat's own group, so it floats, turns and backs away with the boat.
 *
 * `boat`: the boat's group. Without it, the knight looks for the boat beside itself: the
 * first group in its own parent (the site's scene puts it right after the boat).
 * `cue` is asked every frame what the page is doing.
 */
export interface CrewCue {
  act: Act
  exploded?: number
  ping?: number
  cheer?: boolean
}

/** how far the cabin's roof lifts when the boat is taken apart (the shell's `explode` in DelphylaxModel) */
const ROOF_LIFT = 1.38

export function KnightCrew({ boat, cue, still = false }: { boat?: RefObject<THREE.Group | null>; cue: () => CrewCue; still?: boolean }) {
  const actor = useMemo(() => makeActor(BOAT_S, ROOF_LIFT), [])
  const anchor = useRef<THREE.Group>(null)
  const home = useRef<THREE.Object3D | null>(null)
  const cam = useMemo(() => new THREE.Vector3(), [])

  useEffect(
    () => () => {
      actor.root.removeFromParent()
      actor.dispose()
    },
    [actor],
  )

  useFrame(({ camera }, dt) => {
    // find the boat, once, and climb aboard
    if (!home.current) {
      const found = boat ? boat.current : (anchor.current?.parent?.children.find((c) => c !== anchor.current && (c as THREE.Group).isGroup) ?? null)
      if (!found) return
      home.current = found
      found.add(actor.root)
    }
    const c = cue()
    actor.update(Math.min(dt, 0.05), { act: c.act, exploded: c.exploded ?? 0, ping: c.ping ?? 0, cheer: !!c.cheer, camera: camera.getWorldPosition(cam), still })
  })

  return <group ref={anchor} />
}
