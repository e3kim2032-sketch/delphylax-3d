import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import { sceneRefs } from '../components/canvas/sceneRefs'
import { useSiteStore } from '../store/useSiteStore'
import type { Look } from './look'

/**
 * The finish on the Robot scene: bloom on the lights, the short colour pulse on each
 * simulated sonar ping (as on main), and a vignette. `smooth` turns on edge smoothing;
 * phones leave it off to keep the frame rate.
 */
export function SceneEffects({ look, smooth }: { look: Look; smooth: boolean }) {
  const ca = useRef<{ offset: THREE.Vector2 }>(null)
  const offset = useRef(new THREE.Vector2(0.0004, 0.0003))
  useFrame((_, dt) => {
    sceneRefs.caPulse = Math.max(0, sceneRefs.caPulse - dt * 1.6)
    // the pulse marks a simulated sonar ping, so it shows only in the Field Test simulation
    const p = useSiteStore.getState().section === 'sandbox' ? sceneRefs.caPulse : 0
    const amt = 0.0003 + p * p * 0.004
    offset.current.set(amt, amt * 0.7)
    if (ca.current) ca.current.offset.copy(offset.current)
  })
  return (
    <EffectComposer multisampling={smooth ? 4 : 0} enableNormalPass={false}>
      <Bloom intensity={look.bloom.intensity} luminanceThreshold={look.bloom.threshold} luminanceSmoothing={0.3} mipmapBlur radius={0.65} />
      <ChromaticAberration ref={ca as never} blendFunction={BlendFunction.NORMAL} offset={offset.current} radialModulation modulationOffset={0.3} />
      <Vignette eskil={false} offset={0.22} darkness={look.vignette} />
    </EffectComposer>
  )
}
