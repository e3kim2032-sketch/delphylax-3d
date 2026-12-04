import { KnightCrew, type CrewCue } from '../../three/KnightCrew'
import type { Act } from '../../ui/knight/actor'
import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { AdaptiveDpr, Preload, Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { DelphylaxModel, HiddenPinsContext, SearchlightAimContext, ThrusterClampsContext } from './DelphylaxModel'
import type { PartId } from '../../data/research'
import { SonarField } from './SonarField'
import { CameraRig } from './CameraRig'
import { Sea, CastShadows } from '../../three/Sea'
import { SceneEffects } from '../../three/SceneEffects'
import { SITE_LOOK } from '../../three/look'
import { beam } from '../../three/beam'
import { motion } from '../../motion/engine'
import { useSiteStore, type Section } from '../../store/useSiteStore'
import { sceneRefs } from './sceneRefs'

if (import.meta.env.DEV) {
  ;(window as unknown as { __dlx: unknown }).__dlx = { store: useSiteStore, refs: sceneRefs, beam }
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

const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** how far round from the bow the lamps can turn, in radians */
const BEAM_TURN = 1.3

/**
 * The searchlights follow the reader's pointer across the water. With no pointer (a phone),
 * or once the pointer has been still for a few seconds, they sweep slowly from side to side
 * like a boat searching. With reduced motion they point straight ahead and stay there.
 */
function BeamAim() {
  const ray = useMemo(() => new THREE.Raycaster(), [])
  const water = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02), [])
  const hit = useMemo(() => new THREE.Vector3(), [])
  const ndc = useMemo(() => new THREE.Vector2(), [])
  const seen = useRef({ x: 0, y: 0, t: -10 })
  useFrame(({ camera, clock }, dt) => {
    if (!beam.ready) return
    const t = clock.elapsedTime
    const ptr = useSiteStore.getState().pointer
    if (ptr.x !== seen.current.x || ptr.y !== seen.current.y) seen.current = { x: ptr.x, y: ptr.y, t }
    // the slow search sweep
    const turn = REDUCED ? 0 : Math.sin(t * 0.42) * 0.6
    const reach = 3.4 + (REDUCED ? 0 : Math.sin(t * 0.27) * 0.7)
    let dx = beam.fx * Math.cos(turn) - beam.fz * Math.sin(turn)
    let dz = beam.fx * Math.sin(turn) + beam.fz * Math.cos(turn)
    let d = reach
    const following = !REDUCED && t - seen.current.t < 3.5 && camera.position.y > 0.05
    if (following) {
      ndc.set(ptr.x, -ptr.y)
      ray.setFromCamera(ndc, camera)
      if (ray.ray.intersectPlane(water, hit)) {
        let hx = hit.x - beam.ox
        let hz = hit.z - beam.oz
        const hd = Math.hypot(hx, hz) || 1
        hx /= hd
        hz /= hd
        // the lamps are on the front of the cabin: they cannot turn to face astern
        if (hx * beam.fx + hz * beam.fz < Math.cos(BEAM_TURN)) {
          const a = BEAM_TURN * (Math.sign(beam.fx * hz - beam.fz * hx) || 1)
          hx = beam.fx * Math.cos(a) - beam.fz * Math.sin(a)
          hz = beam.fx * Math.sin(a) + beam.fz * Math.cos(a)
        }
        dx = hx
        dz = hz
        d = Math.min(6.5, Math.max(1.5, hd))
      }
    }
    const k = 1 - Math.exp(-dt * (following ? 7 : 1.6))
    beam.x += (beam.ox + dx * d - beam.x) * k
    beam.z += (beam.oz + dz * d - beam.z) * k
  })
  return null
}

/**
 * The boat leans a little towards the pointer, and pitches with the speed of the scroll,
 * from the page's one motion loop (src/motion/engine.ts). Small angles: it is a boat
 * shifting on the water, not a spinning model.
 */
function Lean({ children }: { children: ReactNode }) {
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    const grp = g.current
    if (!grp || REDUCED || !motion.on) return
    const k = 1 - Math.exp(-dt * 3)
    const pitch = Math.max(-1, Math.min(1, motion.vel / 2600))
    grp.rotation.z += (-motion.px * 0.05 - grp.rotation.z) * k
    grp.rotation.x += (motion.py * 0.03 + pitch * 0.06 - grp.rotation.x) * k
  })
  return <group ref={g}>{children}</group>
}

/**
 * Taken apart, the boat's parts hang in the dark above the deck. A soft light from the
 * camera's side comes up with them, so every part can be seen while it is ringed.
 */
function ApartLight() {
  const light = useRef<THREE.PointLight>(null)
  useFrame(({ camera }) => {
    const l = light.current
    if (!l) return
    // it rides just above the camera, so whichever side the camera is on is the side that is lit
    l.position.set(camera.position.x, camera.position.y + 1.5, camera.position.z)
    l.intensity = sceneRefs.exploded * 130
  })
  return <pointLight ref={light} intensity={0} color="#e6eef6" distance={18} decay={2} />
}

/** wide screens get soft shadows and smoothed edges; phones keep the frame rate */
const WIDE = typeof window !== 'undefined' && window.matchMedia('(min-width: 900px)').matches

/** what the knight on the roof does in each chapter (src/ui/knight/actor.ts) */
const CREW_ACT: Record<Section, Act> = { hero: 'patrol', problem: 'peer', how: 'ride', pod: 'watch', sandbox: 'lookout', proof: 'rest', cost: 'patrol' }
const crewCue = (): CrewCue => {
  const st = useSiteStore.getState()
  return { act: CREW_ACT[st.section], exploded: sceneRefs.exploded, ping: sceneRefs.lastPing, cheer: st.section === 'pod' && st.podDropAt !== null }
}

export function Scene() {
  const setWebglOk = useSiteStore((s) => s.setWebglOk)
  const look = SITE_LOOK
  // the opening: the scene arrives dark, then the searchlights come on (once per visit; never with reduced motion)
  useEffect(() => {
    if (REDUCED || document.documentElement.classList.contains('no-intro') || window.scrollY > 40) return
    const { toggleLights } = useSiteStore.getState()
    toggleLights(false)
    const id = window.setTimeout(() => toggleLights(true), 1300)
    return () => {
      window.clearTimeout(id)
      toggleLights(true)
    }
  }, [])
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
              <SearchlightAimContext.Provider value={beam}>
                <Lean>
                  <DelphylaxModel />
                  {/* the knight, aboard: it must come right after the boat, which it looks for beside itself */}
                  <KnightCrew cue={crewCue} still={REDUCED} />
                </Lean>
              </SearchlightAimContext.Provider>
            </ThrusterClampsContext.Provider>
          </HiddenPinsContext.Provider>
          <BeamAim />
          <ApartLight />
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
