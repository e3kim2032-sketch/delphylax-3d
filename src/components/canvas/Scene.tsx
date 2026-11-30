import { useEffect, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Preload, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { DelphylaxModel, HiddenPinsContext, ThrusterClampsContext } from './DelphylaxModel'
import type { PartId } from '../../data/research'
import { SonarField } from './SonarField'
import { CameraRig } from './CameraRig'
import { Sea, CastShadows } from '../../three/Sea'
import { SceneEffects } from '../../three/SceneEffects'
import { SITE_LOOK } from '../../three/look'
import { useSiteStore } from '../../store/useSiteStore'
import { sceneRefs } from './sceneRefs'

if (import.meta.env.DEV) {
  ;(window as unknown as { __dlx: unknown }).__dlx = { store: useSiteStore, refs: sceneRefs }
}

function PointerTracker() {
  const setPointer = useSiteStore((s) => s.setPointer)
  useEffect(() => {
    let raf = 0
    let nx = 0
    let ny = 0
    const onMove = (e: PointerEvent) => {
      nx = (e.clientX / window.innerWidth) * 2 - 1
      ny = (e.clientY / window.innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0
        setPointer(nx, ny)
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [setPointer])
  return null
}

function EnvStrength({ value }: { value: number }) {
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    scene.environmentIntensity = value
  }, [scene, value])
  return null
}

/**
 * The simulated riverbed, its sonar pings and its search target are the Field Test: a
 * simulation, and labelled as one there. They are drawn only in that section, and only
 * while the camera is under the surface. Everywhere else the scene is the boat on clear
 * water (Still C), so nothing simulated shows without its label.
 */
function BelowOnly({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame(({ camera }) => {
    if (g.current) g.current.visible = camera.position.y < 0.02 && useSiteStore.getState().section === 'sandbox'
  })
  return <group ref={g}>{children}</group>
}

/**
 * The 3D model still draws a marker dropper and grab lines. Whether they are part of the
 * robot is an open question (fill-in.md), so the site makes no claim about them: their
 * numbered pins are left off, and the parts list has no row for them.
 */
const NO_CLAIM_PINS: ReadonlySet<PartId> = new Set<PartId>(['markers', 'grablines'])

/** wide screens get soft shadows and smoothed edges; phones keep the frame rate */
const WIDE = typeof window !== 'undefined' && window.matchMedia('(min-width: 900px)').matches

export function Scene() {
  const setWebglOk = useSiteStore((s) => s.setWebglOk)
  const look = SITE_LOOK
  return (
    <div className="scene-root fixed inset-0 z-0" aria-hidden>
      <Canvas
        shadows={look.sun.shadows && WIDE}
        dpr={[1, 1.5]}
        gl={{ antialias: false, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ fov: look.camera.fov, near: 0.1, far: 160, position: look.camera.pos }}
        onCreated={(state) => {
          const { gl } = state
          // dev only: lets tests step frames by hand when the tab is in the background
          if (import.meta.env.DEV) (window as unknown as { __dlx: { r3f?: unknown } }).__dlx.r3f = state
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = look.exposure
          gl.setClearColor('#0f1519')
        }}
        onError={() => setWebglOk(false)}
      >
        <CameraRig />
          {/* procedural reflection environment — no external HDR to fail */}
          <Environment resolution={256} frames={1}>
            <Lightformer form="ring" intensity={3} color="#8fb6d2" position={[0, 5, -4]} scale={8} />
            <Lightformer form="rect" intensity={1.6} color="#ff8a73" position={[-6, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2, 1]} />
            <Lightformer form="rect" intensity={2} color="#7fb3d5" position={[6, 0.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 1.5, 1]} />
            <Lightformer form="circle" intensity={1.5} color="#ffffff" position={[2, 6, 3]} scale={3} />
            <Lightformer form="rect" intensity={0.8} color="#1e3a8a" position={[0, -5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
          </Environment>
          <EnvStrength value={look.env} />
          <Sea look={look} />
          {/* phones see the boat from further round, on its shadow side: one soft fill so its colours read */}
          {!WIDE && <pointLight position={[4.6, 1.5, 3.9]} intensity={64} color="#d6e4f0" distance={14} decay={2} />}
          <BelowOnly>
            <SonarField />
          </BelowOnly>
          <HiddenPinsContext.Provider value={NO_CLAIM_PINS}>
            <ThrusterClampsContext.Provider value={false}>
              <DelphylaxModel />
            </ThrusterClampsContext.Provider>
          </HiddenPinsContext.Provider>
          <CastShadows on={look.sun.shadows && WIDE} />
          <SceneEffects look={look} smooth={WIDE} />
          <Preload all />
        <AdaptiveDpr pixelated />
      </Canvas>
      <div
        ref={(el) => {
          sceneRefs.htmlPortal.current = el
        }}
        className="pointer-events-none absolute inset-0"
      />
      <PointerTracker />
    </div>
  )
}
