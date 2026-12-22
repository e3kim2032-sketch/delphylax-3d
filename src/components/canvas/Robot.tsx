import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader, type GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { Part, Pin, SearchlightAimContext } from './DelphylaxModel'
import { sceneRefs, MM } from './sceneRefs'
import { useSiteStore } from '../../store/useSiteStore'
import type { PartId } from '../../data/research'

/**
 * DELPHYLAX, the whole robot, drawn from its own 3D model: public/models/delphylax_robot.glb.
 * It was built in Blender (Dec 21-22, 2026) from Eddie's photos of the assembled robot and
 * his print files. Its Pod is the Pod's own CAD shape (372 mm long, the same as
 * public/models/delphylax_pod.glb), printed white, with the blue pool noodle on its tail.
 * The pitch keeps its own boat (DelphylaxModel.tsx); every page of the site draws this one.
 *
 * The file is in metres: +X toward the bow, +Y up, +Z to starboard, the origin in the middle
 * of the deck at the height of the pipes' axis. Here it sits in the boat's own frame, as the
 * old boat did (x to starboard, y up, the bow toward -z), at the site's scale.
 *
 * Its one animation, "Pod_lowering", is scrubbed, not played: 0 is the Pod hanging at the
 * back on its string, 1 is the servo arm down and the Pod let down into the water.
 */
type V3 = [number, number, number]

/** the model's file, relative to the site root */
export const ROBOT_FILE = 'models/delphylax_robot.glb'
/** scene units per metre of the file */
const K = 1000 * MM
/** a point of the file (metres) in the boat's frame (scene units) */
export const fromFile = (X: number, Y: number, Z: number): V3 => [Z * K, Y * K, -X * K]
/** the colour the Pod is printed in (Eddie, Dec 21-22, 2026: "White"), as the model has it */
export const POD_WHITE = '#e7e7e3'
/** the Pod's light, once it is in the water (Eddie: it lights up green when it hits the water) */
const POD_GLOW = '#4dff88'

/* ------------------------------------------------------------------ */
/* Loading                                                              */
/* ------------------------------------------------------------------ */
const loads = new Map<string, Promise<GLTF>>()
function loadRobot(url: string) {
  let p = loads.get(url)
  if (!p) {
    p = new GLTFLoader().loadAsync(url).then((gltf) => {
      gltf.scene.traverse((o) => {
        const mesh = o as THREE.Mesh
        if (!mesh.isMesh) return
        mesh.castShadow = true
        mesh.receiveShadow = true
        const mat = mesh.material as THREE.MeshPhysicalMaterial
        // see-through plastics: plain transparency, not a second render of the whole scene each frame
        if (mat.transmission > 0) {
          mat.opacity = 1 - mat.transmission * 0.5
          mat.transmission = 0
          mat.transparent = true
        }
        mat.envMapIntensity = 0.9
      })
      // the maker's code printed on the pipe is someone else's marking: not drawn
      const text = gltf.scene.getObjectByName('Pipe_text')
      if (text) text.visible = false
      return gltf
    })
    loads.set(url, p)
  }
  return p
}

/** The model, or null until its file has loaded. No Suspense needed. */
export function useRobotFile(url: string) {
  const [gltf, setGltf] = useState<GLTF | null>(null)
  useEffect(() => {
    let alive = true
    loadRobot(url)
      .then((g) => {
        if (alive) setGltf(g)
      })
      .catch((err) => console.warn('The Delphylax model did not load:', err))
    return () => {
      alive = false
    }
  }, [url])
  return gltf
}

/* ------------------------------------------------------------------ */
/* Taking it apart                                                      */
/* ------------------------------------------------------------------ */
/**
 * The robot's sub-assemblies, by the names of the model's parts, and where each one goes
 * when the robot is taken apart (in the boat's frame, scene units, as the old boat's were).
 * The cabin's shell lifts by SHELL_LIFT, the height the knight on its roof rides up.
 */
export const SHELL_LIFT = 1.38
const GROUPS: { id: string; explode: V3; has: (n: string) => boolean }[] = [
  { id: 'hull-port', explode: [-0.42, -0.12, 0], has: (n) => n.startsWith('HullP_') || n.startsWith('Saddle_P_') || n === 'Pipe_text' },
  { id: 'hull-starboard', explode: [0.42, -0.12, 0], has: (n) => n.startsWith('HullS_') || n.startsWith('Saddle_S_') },
  { id: 'thruster-port', explode: [-0.62, -0.36, 0.3], has: (n) => n.startsWith('ThrusterP_') || n === 'PropP' },
  { id: 'thruster-starboard', explode: [0.62, -0.36, 0.3], has: (n) => n.startsWith('ThrusterS_') || n === 'PropS' },
  { id: 'deck', explode: [0, 0.3, 0], has: (n) => n.startsWith('Deck_') || n === 'LED_strip' || n.startsWith('Pod_cradle') },
  { id: 'box', explode: [0, 0.66, 0], has: (n) => n.startsWith('Box_') || n.startsWith('Wire_') || n.startsWith('Gland_') || n === 'Cable_connector' },
  {
    id: 'shell',
    explode: [0, SHELL_LIFT, 0],
    has: (n) =>
      n.startsWith('Housing_') || n.startsWith('Front_') || n.startsWith('Headlight_') || n === 'Heat_camera' || n === 'Visor' || n === 'Fin' || n === 'Fin_plate',
  },
  { id: 'lidar', explode: [0, 1.8, -0.12], has: (n) => n.startsWith('Lidar_') },
  // the downward sonar, in the middle of the deck facing down (Eddie, Dec 22, 2026): it stays where it is, under the lifted deck
  { id: 'sonar-down', explode: [0, -0.06, 0], has: (n) => n.startsWith('Sonar_down_') },
  { id: 'sonar', explode: [0, -0.2, -0.64], has: (n) => n.startsWith('Sonar') || n.startsWith('Fishfinder_') },
  { id: 'pod', explode: [0.1, 0.9, 1.05], has: (n) => n === 'Pod' || n.startsWith('Pod_string') || n.startsWith('Servo_') },
]
const explodeOf = (id: string) => GROUPS.find((g) => g.id === id)!.explode

/** the numbered pins, each on the part it names, travelling with that part */
const PINS: { id: PartId; at: V3; group: string; spot?: string }[] = [
  { id: 'hulls', at: fromFile(0.2, 0.057, 0.21), group: 'hull-starboard' },
  { id: 'deck', at: fromFile(0.215, 0.08, 0.215), group: 'deck' },
  { id: 'box', at: fromFile(-0.05, 0.188, 0.06), group: 'box' },
  { id: 'thrusters', at: fromFile(-0.32, -0.078, 0.21), group: 'thruster-starboard' },
  { id: 'sensors', at: fromFile(0.124, 0.234, -0.012), group: 'lidar', spot: 'top' },
  // the front panel, with the lights and the camera (Eddie, Dec 22, 2026)
  { id: 'sensors', at: fromFile(0.2, 0.168, -0.012), group: 'shell', spot: 'front' },
  // the heat camera: the hole left of the lights, seen from the front (Eddie, Dec 22, 2026: "Left hole")
  { id: 'sensors', at: fromFile(0.197, 0.137, 0.035), group: 'shell', spot: 'heat' },
  { id: 'sensors', at: fromFile(0.3, 0.012, 0), group: 'sonar', spot: 'sonar' },
  { id: 'sensors', at: fromFile(0, 0.055, 0), group: 'sonar-down', spot: 'sonar' },
  { id: 'pod', at: fromFile(-0.31, 0.27, -0.17), group: 'pod' },
]

/** where the halo rings sit for each part, for the stages that ring one part */
export const ROBOT_HALOS: Partial<Record<PartId, { at: V3; r: number }[]>> = {
  hulls: [
    { at: fromFile(0.42, 0, -0.21), r: 0.2 },
    { at: fromFile(0.42, 0, 0.21), r: 0.2 },
  ],
  deck: [{ at: fromFile(0, 0.08, 0), r: 0.5 }],
  box: [{ at: fromFile(0, 0.15, -0.012), r: 0.34 }],
  thrusters: [
    { at: fromFile(-0.33, -0.095, -0.21), r: 0.17 },
    { at: fromFile(-0.33, -0.095, 0.21), r: 0.17 },
  ],
  sensors: [
    { at: fromFile(0.2, 0.13, -0.012), r: 0.2 },
    { at: fromFile(0.124, 0.22, -0.012), r: 0.15 },
    { at: fromFile(0.29, 0, 0.05), r: 0.17 },
  ],
  pod: [{ at: fromFile(-0.3, 0.13, -0.17), r: 0.32 }],
}

/* ------------------------------------------------------------------ */
/* One drawn copy of the model                                          */
/* ------------------------------------------------------------------ */
interface Piece {
  o: THREE.Object3D
  /** where it rests: the file's place, or the animation's when the animation moves it */
  rest: THREE.Vector3
  /** its travel when taken apart, in the file's own frame */
  d: THREE.Vector3
}
/** one track of the Pod's animation, read straight from its keyframes */
interface Track {
  o: THREE.Object3D
  prop: 'position' | 'quaternion' | 'scale'
  at: THREE.Interpolant
}
interface Copy {
  root: THREE.Object3D
  pieces: Piece[]
  /**
   * The animation's tracks. They are evaluated by hand, every frame: three's mixer leaves a
   * part alone when its animated value has not changed, which would leave the taking-apart
   * offset to pile up on it.
   */
  tracks: Track[]
  /** the clip's length in seconds */
  end: number
  pod: THREE.Object3D | null
  podHome: THREE.Object3D | null
  podScale: THREE.Vector3
  strings: THREE.Object3D[]
  podLight: THREE.MeshStandardMaterial | null
  podLightMesh: THREE.Object3D | null
  lens: THREE.MeshStandardMaterial | null
}

function makeCopy(gltf: GLTF): Copy {
  const root = gltf.scene.clone(true)
  // the materials this copy changes while it runs get their own copies
  const own = (name: string) => {
    let mat: THREE.MeshStandardMaterial | null = null
    root.traverse((o) => {
      const mesh = o as THREE.Mesh
      if (!mesh.isMesh) return
      const m = mesh.material as THREE.MeshStandardMaterial
      if (m.name !== name) return
      if (!mat) mat = m.clone()
      mesh.material = mat
    })
    return mat as THREE.MeshStandardMaterial | null
  }
  const podLight = own('Pod_light')
  const lens = own('Headlight_lens')
  const clip = gltf.animations.find((a) => a.name === 'Pod_lowering') ?? null
  const tracks: Track[] = []
  for (const tr of clip?.tracks ?? []) {
    const [name, prop] = tr.name.split('.')
    const o = root.getObjectByName(name)
    if (o && (prop === 'position' || prop === 'quaternion' || prop === 'scale')) tracks.push({ o, prop, at: (tr as THREE.KeyframeTrack & { createInterpolant: () => THREE.Interpolant }).createInterpolant() })
  }
  const moved = new Set(tracks.filter((t) => t.prop === 'position').map((t) => t.o.name))
  const pieces: Piece[] = []
  const top = root.getObjectByName('Delphylax') ?? root
  for (const o of top.children) {
    const g = GROUPS.find((x) => x.has(o.name))
    if (!g) continue
    const [x, y, z] = g.explode
    pieces.push({ o, rest: o.position.clone(), d: new THREE.Vector3(-z / K, y / K, x / K) })
    if (moved.has(o.name)) o.userData.animated = true
  }
  const pod = root.getObjectByName('Pod') ?? null
  return {
    root,
    pieces,
    tracks,
    end: clip ? clip.duration : 0,
    pod,
    podHome: pod?.parent ?? null,
    podScale: pod ? pod.scale.clone() : new THREE.Vector3(1, 1, 1),
    strings: ['Pod_string_nose', 'Pod_string_fin'].map((n) => root.getObjectByName(n)).filter((o): o is THREE.Object3D => !!o),
    podLight,
    podLightMesh: root.getObjectByName('Pod_light') ?? null,
    lens,
  }
}

/** puts the animated parts where the animation has them at `time` seconds */
function pose(copy: Copy, time: number) {
  for (const tr of copy.tracks) {
    const v = tr.at.evaluate(time) as unknown as number[]
    if (tr.prop === 'quaternion') tr.o.quaternion.fromArray(v)
    else tr.o[tr.prop].fromArray(v)
  }
}

/* ------------------------------------------------------------------ */
/* The Pod's release                                                    */
/* ------------------------------------------------------------------ */
/** What a page tells the Pod each frame. */
export interface PodCue {
  /** false: it hangs at the back. true: it has been released */
  dropped: boolean
  /** seconds since the release */
  since: number
  /** reduced motion: no bobbing, final state only */
  reduce: boolean
}
const HANGING = (): PodCue => ({ dropped: false, since: 0, reduce: true })
/** seconds the servo takes to let the Pod down into the water */
const LOWER = 1.2

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    grad.addColorStop(0, 'rgba(196,255,214,0.9)')
    grad.addColorStop(0.3, 'rgba(77,255,136,0.42)')
    grad.addColorStop(1, 'rgba(40,200,100,0)')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* ------------------------------------------------------------------ */
/* The searchlights on the front plate                                  */
/* ------------------------------------------------------------------ */
/** the two lamps, and the point between them the beam leaves from */
const LAMPS: V3[] = [fromFile(0.205, 0.13, 0.0065), fromFile(0.205, 0.13, -0.0305)]
const LAMPS_MID: V3 = fromFile(0.205, 0.13, -0.012)
const LAMP_POWER = 14

function Searchlights({ lens }: { lens: THREE.MeshStandardMaterial | null }) {
  const spots = useRef<(THREE.SpotLight | null)[]>([])
  const aim = useContext(SearchlightAimContext)
  const a = useMemo(() => new THREE.Vector3(), [])
  const b = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, -0.3, -4)
    return o
  }, [])
  useFrame((_, dt) => {
    const on = useSiteStore.getState().lights ? 1 : 0
    const k = 1 - Math.exp(-dt * 6)
    if (lens) {
      lens.emissive.set('#fff4c2')
      lens.emissiveIntensity = THREE.MathUtils.lerp(lens.emissiveIntensity, on * 4, k)
    }
    for (const s of spots.current) if (s) s.intensity = THREE.MathUtils.lerp(s.intensity, on * LAMP_POWER, k)
    const p = target.parent
    if (aim && p) {
      // where the lamps are and which way the bow faces, in the world
      p.localToWorld(a.set(...LAMPS_MID))
      p.localToWorld(b.set(0, -0.3, -4))
      const fx = b.x - a.x
      const fz = b.z - a.z
      const fl = Math.hypot(fx, fz) || 1
      aim.ox = a.x
      aim.oz = a.z
      aim.fx = fx / fl
      aim.fz = fz / fl
      if (!aim.ready) {
        aim.x = b.x
        aim.z = b.z
        aim.ready = true
      }
      aim.power = (spots.current[0]?.intensity ?? 0) / LAMP_POWER
      // turn the lamps towards the aim point
      p.worldToLocal(b.set(aim.x, 0.02, aim.z))
      target.position.lerp(b, 1 - Math.exp(-dt * 8))
    }
  })
  return (
    <>
      {LAMPS.map((at, i) => (
        <spotLight
          key={i}
          ref={(s) => {
            spots.current[i] = s
          }}
          position={at}
          target={target}
          angle={0.45}
          penumbra={0.7}
          intensity={LAMP_POWER}
          distance={9}
          color="#fff1c2"
          decay={1.5}
        />
      ))}
      <primitive object={target} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* The robot                                                            */
/* ------------------------------------------------------------------ */
/**
 * Every part of the robot, in the boat's frame: put it inside the boat's group, where the
 * old boat's parts went. `url` is the model's file as the page reaches it. `pod` says each
 * frame whether the Pod has been released (by default it hangs at the back). Once the Pod
 * is in the water it is handed to the scene itself, so it stays where it fell when the
 * robot moves off; it comes back aboard when the cue says it has not been released.
 */
export function RobotParts({ url, pod = HANGING }: { url: string; pod?: () => PodCue }) {
  const gltf = useRobotFile(url)
  const copy = useMemo(() => (gltf ? makeCopy(gltf) : null), [gltf])
  const scene = useThree((s) => s.scene)
  const free = useRef(false)
  const freedAt = useRef(0)
  const floatAt = useMemo(() => new THREE.Vector3(), [])
  const floatQ = useMemo(() => new THREE.Quaternion(), [])
  const wobble = useMemo(() => new THREE.Quaternion(), [])
  const euler = useMemo(() => new THREE.Euler(), [])
  const lightAt = useMemo(() => new THREE.Vector3(), [])
  const glowLight = useRef<THREE.PointLight>(null)
  const halo = useRef<THREE.Sprite>(null)
  const ripples = useRef<(THREE.Mesh | null)[]>([])
  const tex = useMemo(glowTexture, [])

  // a released Pod lives in the scene: take it away with the robot
  useEffect(
    () => () => {
      if (copy?.pod && free.current) copy.pod.removeFromParent()
    },
    [copy],
  )

  useFrame(({ clock }) => {
    if (!copy) return
    const c = pod()
    const t = clock.elapsedTime
    const u = c.dropped ? (c.reduce ? 1 : Math.min(1, c.since / LOWER)) : 0
    const p = copy.pod
    // true when the animation has just put its parts in place this frame
    let posed = false

    if (u < 1 || !p) {
      // aboard: the Pod hangs, or the servo is letting it down
      if (free.current && p && copy.podHome) {
        copy.podHome.add(p)
        p.scale.copy(copy.podScale)
        free.current = false
      }
      pose(copy, THREE.MathUtils.smootherstep(u, 0, 1) * copy.end)
      posed = true
      for (const s of copy.strings) s.visible = true
    } else if (!free.current) {
      // in the water: the string slips off the servo arm and the Pod floats free
      pose(copy, copy.end)
      posed = true
      for (const s of copy.strings) s.visible = false
      copy.root.updateMatrixWorld(true)
      scene.attach(p)
      floatAt.copy(p.position)
      floatQ.copy(p.quaternion)
      free.current = true
      freedAt.current = t - Math.max(0, c.since - LOWER)
    }

    // the animated parts rest where the animation has put them
    const k = sceneRefs.exploded
    for (const piece of copy.pieces) {
      if (piece.o === p && free.current) continue
      if (posed && piece.o.userData.animated) piece.rest.copy(piece.o.position)
      piece.o.position.copy(piece.rest).addScaledVector(piece.d, k)
    }

    // afloat: it bobs, and its light comes on
    let glow = 0
    if (free.current && p) {
      const s = c.reduce ? 10 : t - freedAt.current
      const idle = c.reduce ? 0 : 1
      const settle = Math.exp(-Math.min(s, 20) * 2)
      p.position.set(floatAt.x, floatAt.y - 0.05 * settle * Math.cos(s * 6.5) + Math.sin(t * 1.3) * 0.012 * idle, floatAt.z)
      euler.set(Math.sin(t * 1.1) * 0.04 * idle + 0.2 * settle * Math.sin(s * 6), 0, Math.sin(t * 0.9) * 0.05 * idle)
      p.quaternion.copy(floatQ).multiply(wobble.setFromEuler(euler))
      glow = THREE.MathUtils.smoothstep(s, 0.1, 1.1)
    }
    const breathe = c.reduce ? 1 : 0.86 + 0.14 * Math.sin(t * 2.6)
    if (copy.podLight) {
      copy.podLight.emissive.set(POD_GLOW)
      copy.podLight.emissiveIntensity = glow * 3 * breathe
    }
    if (copy.podLightMesh && glow > 0) copy.podLightMesh.getWorldPosition(lightAt)
    if (glowLight.current) {
      glowLight.current.intensity = glow * 1.4 * breathe
      glowLight.current.position.copy(lightAt)
    }
    if (halo.current) {
      halo.current.visible = glow > 0.01
      halo.current.position.copy(lightAt)
      halo.current.material.opacity = glow * 0.4 * breathe
      halo.current.scale.setScalar(0.9 + 0.1 * breathe)
    }
    for (let i = 0; i < 3; i++) {
      const m = ripples.current[i]
      if (!m) continue
      m.visible = free.current
      if (!m.visible || !p) continue
      const s = t - freedAt.current
      const ph = c.reduce ? (i + 1) / 4 : (s * 0.36 + i / 3) % 1
      m.position.set(floatAt.x, 0.045, floatAt.z)
      m.scale.setScalar(0.32 + ph * 1.0)
      ;(m.material as THREE.MeshBasicMaterial).opacity = (1 - ph) * 0.5 * Math.min(1, s * 2 + (c.reduce ? 1 : 0))
    }
  }, -1)

  if (!copy) return null
  return (
    <>
      <primitive object={copy.root} rotation={[0, Math.PI / 2, 0]} scale={K} />
      <Part explode={explodeOf('shell')}>
        <Searchlights lens={copy.lens} />
      </Part>
      {PINS.map((pin, i) => (
        <Part key={i} explode={explodeOf(pin.group)}>
          <Pin id={pin.id} at={pin.at} spot={pin.spot} />
        </Part>
      ))}
      {/* the Pod's light in the water: these live in the world, where the Pod floats */}
      <WorldSpace>
        <pointLight ref={glowLight} color={POD_GLOW} intensity={0} distance={2.4} decay={2} />
        <sprite ref={halo} visible={false}>
          <spriteMaterial map={tex} color={POD_GLOW} transparent depthWrite={false} opacity={0} toneMapped={false} />
        </sprite>
        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            ref={(m) => {
              ripples.current[i] = m
            }}
            rotation={[-Math.PI / 2, 0, 0]}
            visible={false}
          >
            <ringGeometry args={[0.92, 1, 64]} />
            <meshBasicMaterial color="#9dffc0" transparent opacity={0} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </WorldSpace>
    </>
  )
}

/** Children placed straight in the scene, outside the boat's moving group. */
function WorldSpace({ children }: { children: React.ReactNode }) {
  const scene = useThree((s) => s.scene)
  const g = useMemo(() => new THREE.Group(), [])
  useEffect(() => {
    scene.add(g)
    return () => {
      scene.remove(g)
    }
  }, [scene, g])
  return <primitive object={g}>{children}</primitive>
}

/* ------------------------------------------------------------------ */
/* The robot in the film                                                */
/* ------------------------------------------------------------------ */
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** seconds since the Pod was released on the Robot page (a huge number with reduced motion: final state at once) */
const podSince = (at: number) => (REDUCED ? 1e6 : (performance.now() - at) / 1000)
const filmPod = (): PodCue => {
  const at = useSiteStore.getState().podDropAt
  return { dropped: at !== null, since: at === null ? 0 : podSince(at), reduce: REDUCED }
}
/*
  After the drop the robot backs away (Eddie, Dec 22, 2026: "Turn, then back away"). The Pod lands
  between the two hulls at the back, so reversing straight off would run into it: the robot drives
  forward far enough to turn without its hulls sweeping the Pod, turns round on the spot to face
  the float (its lights and cameras on it), then reverses away from it.
*/
const CLEAR = 1.3 // forward, until the robot can turn clear of the Pod
const BACK_OFF = 1.5 // then backwards, facing the Pod

/**
 * The robot on the Robot page's water: it floats, comes apart for "How it works", pings
 * with its sonar, lets the Pod down off its back and backs away so the person holds the
 * float and not the robot. The knight looks for the first group here, the boat's own.
 */
export function SiteRobot() {
  const root = useRef<THREE.Group>(null)
  const emitPing = useSiteStore((s) => s.emitPing)
  const sonar = useMemo(() => new THREE.Vector3(...fromFile(0.25, 0.03, 0.11)), [])
  const stern = useMemo(() => new THREE.Vector3(...fromFile(-0.4, 0.1, 0)), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const off = useRef(0)

  useFrame(({ clock }, dt) => {
    const g = root.current
    if (!g) return
    const t = clock.elapsedTime
    const st = useSiteStore.getState()

    sceneRefs.exploded = THREE.MathUtils.lerp(sceneRefs.exploded, st.explodedOn ? 1 : 0, 1 - Math.exp(-dt * 3.2))

    // float at the waterline: the pipes' axis about 16 mm above the water, a gentle pitch and roll
    const depth = sceneRefs.depth01
    g.position.y = 0.02 + 16 * MM + Math.sin(t * 0.9) * 0.025 * (1 - depth * 0.6)
    g.rotation.z = Math.sin(t * 0.7) * 0.02
    g.rotation.x = Math.sin(t * 0.55 + 1) * 0.015
    // once the Pod is in the water: clear it, turn round to face it, back away from it
    const since = st.podDropAt === null ? -1 : podSince(st.podDropAt)
    const go = LOWER + 0.5
    const clear = THREE.MathUtils.smoothstep(since, go, go + 1.6)
    const turn = THREE.MathUtils.smoothstep(since, go + 1.3, go + 3.5)
    const back = THREE.MathUtils.smoothstep(since, go + 3.3, go + 6.5)
    const x = CLEAR * clear + BACK_OFF * back
    off.current = REDUCED ? x : THREE.MathUtils.lerp(off.current, x, 1 - Math.exp(-dt * 5))
    g.position.x = off.current
    // the bow swings round past the camera's side of the water
    const yaw = -Math.PI / 2 - Math.PI * turn + st.pointer.x * 0.1
    g.rotation.y = REDUCED ? yaw : THREE.MathUtils.lerp(g.rotation.y, yaw, 1 - Math.exp(-dt * 2))
    sceneRefs.heading = ((178 + 180 * turn + st.pointer.x * 12 + 360) % 360 + 360) % 360

    g.updateMatrixWorld()
    tmp.copy(sonar).applyMatrix4(g.matrixWorld)
    sceneRefs.nose.copy(tmp)
    tmp.copy(stern).applyMatrix4(g.matrixWorld)
    sceneRefs.stern.copy(tmp)
    sceneRefs.robot.copy(g.position)

    // the sonar's ping, every few seconds
    const now = performance.now() / 1000
    const interval = st.section === 'hero' ? 3.4 : 4.8
    if (now - sceneRefs.lastPing > interval) emitPing(sceneRefs.nose.x, sceneRefs.nose.y, sceneRefs.nose.z)
    const last = st.pings[st.pings.length - 1]
    if (last && last.t > sceneRefs.lastPing) {
      sceneRefs.lastPing = last.t
      sceneRefs.caPulse = 1
    }
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return
    e.stopPropagation()
    emitPing(sceneRefs.nose.x, sceneRefs.nose.y, sceneRefs.nose.z)
  }

  return (
    <group ref={root} rotation={[0, -Math.PI / 2, 0]} onClick={onClick}>
      <RobotParts url={`${import.meta.env.BASE_URL}${ROBOT_FILE}`} pod={filmPod} />
    </group>
  )
}
