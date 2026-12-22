import { createContext, useContext, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useSiteStore } from '../../store/useSiteStore'
import { PARTS_LEGEND, type PartId } from '../../data/research'
import { sceneRefs, MM } from './sceneRefs'
import { Pod, POD_TOP_MM, POD_EXPLODE, type PodControl } from './Pod'

/**
 * DELPHYLAX — procedural model of the real boat, ported from the design
 * (boat coords in mm: x across, y along with the bow at -y, z up).
 * Inside <Boat/> we use three.js local coords: x across, y up, z along (bow = -z).
 * The whole group is yawed so the bow points at +X in the scene.
 */
const S = MM
/** scene units per millimetre, for parts added by other scenes */
export const BOAT_S = S
const HX = 210 // pipe centre offset (mm) — pipes 420 mm apart
const PR = 57 // pipe radius (114 mm diameter)
const PL = 760 // pipe length
const SLEEVE_R = 60.6

export const mm = (x: number, y: number, z: number): [number, number, number] => [x * S, z * S, y * S]

/* ------------------------------------------------------------------ */
/* Materials                                                            */
/* ------------------------------------------------------------------ */
function useMaterials() {
  return useMemo(() => {
    const mk = (color: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) =>
      new THREE.MeshPhysicalMaterial({ color, roughness: 0.55, metalness: 0.05, envMapIntensity: 0.9, ...o })
    return {
      coral: mk('#ff7f66', { roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
      pvc: mk('#eef0ee', { roughness: 0.32, clearcoat: 0.4 }),
      deck: mk('#1b1f24', { roughness: 0.85 }),
      grey: mk('#5b636b', { roughness: 0.6 }),
      black: mk('#15181b', { roughness: 0.4, metalness: 0.3 }),
      steel: mk('#b8c0c8', { roughness: 0.25, metalness: 0.9 }),
      prop: mk('#c0302a', { roughness: 0.3, transparent: true, opacity: 0.9 }),
      glass: mk('#0b1015', { roughness: 0.12, metalness: 0.35, clearcoat: 1 }),
      box: mk('#cfe0ee', { transparent: true, opacity: 0.5, roughness: 0.2, clearcoat: 1 }),
      pcb: mk('#1f6a3a', { roughness: 0.5 }),
      esp: mk('#1565c0', { roughness: 0.5 }),
      disc: mk('#9cc7ea', { roughness: 0.4 }),
      tape: new THREE.MeshBasicMaterial({ color: '#ff8a73', toneMapped: false }),
      led: new THREE.MeshBasicMaterial({ color: '#fff4c2', toneMapped: false }),
      glow: new THREE.MeshBasicMaterial({ color: '#ff2d55', toneMapped: false }),
    }
  }, [])
}
type Mats = ReturnType<typeof useMaterials>

/* ------------------------------------------------------------------ */
/* Explodable part                                                     */
/* ------------------------------------------------------------------ */
interface PartProps {
  base?: [number, number, number]
  explode: [number, number, number]
  children: ReactNode
}
export function Part({ base = [0, 0, 0], explode, children }: PartProps) {
  const ref = useRef<THREE.Group>(null)
  const b = useMemo(() => new THREE.Vector3(...base), [base])
  const e = useMemo(() => new THREE.Vector3(...explode), [explode])
  useFrame(() => {
    const g = ref.current
    if (!g) return
    const k = sceneRefs.exploded
    g.position.set(b.x + e.x * k, b.y + e.y * k, b.z + e.z * k)
    // priority -1: runs ahead of the default frame callbacks (the pins), without taking over rendering
  }, -1)
  return <group ref={ref}>{children}</group>
}

/* ------------------------------------------------------------------ */
/* Numbered pin: matches the parts legend in the Engineering section    */
/* ------------------------------------------------------------------ */
/** The numbered pins belong to the main site's exploded view; other scenes can turn them off. */
export const PinsContext = createContext(true)
/**
 * Pins a scene chooses to leave off, by part id. Empty by default: every pin shows.
 * The site hides the pins of parts it makes no claim about (docs/site-v2/facts-conflicts.md).
 */
export const HiddenPinsContext = createContext<ReadonlySet<PartId>>(new Set())
/**
 * Whether the two hose clamps around each thruster body are drawn. True by default. The
 * site turns them off: the thruster body spins, so it cannot be clamped, and it is held by
 * its base with brackets instead (BRIEF.md section 8).
 */
export const ThrusterClampsContext = createContext(true)
/**
 * Whether the marker dropper (rack, disc, servo and shroud) is drawn. True by default, for
 * the pitch. The site turns it off: the marker dropper is no longer on the robot (Eddie,
 * Dec 8, 2026).
 */
export const MarkerRackContext = createContext(true)
/**
 * Opt-in: a page may hand the boat an aim point for its searchlights (src/three/beam.ts).
 * The boat then turns its lamps towards that point and reports where the lamps are.
 * Without it (the default, and the pitch) the lamps point straight ahead as before.
 */
export interface SearchlightAim {
  x: number
  z: number
  ox: number
  oz: number
  fx: number
  fz: number
  power: number
  ready: boolean
}
export const SearchlightAimContext = createContext<SearchlightAim | null>(null)

export function Pin(props: { id: PartId; at: [number, number, number]; spot?: string }) {
  const on = useContext(PinsContext)
  const hidden = useContext(HiddenPinsContext)
  return on && !hidden.has(props.id) ? <PinInner {...props} /> : null
}

function PinInner({ id, at, spot }: { id: PartId; at: [number, number, number]; spot?: string }) {
  const select = useSiteStore((s) => s.selectPart)
  const selected = useSiteStore((s) => s.selectedPart)
  const ref = useRef<HTMLButtonElement>(null)
  const n = PARTS_LEGEND.findIndex((p) => p.id === id) + 1
  const part = PARTS_LEGEND[n - 1]
  const on = selected === id
  useFrame(() => {
    const el = ref.current
    if (!el) return
    // pins belong to the exploded view; when one part is picked the others step back
    const o = Math.max(0, (sceneRefs.exploded - 0.55) / 0.45)
    el.style.opacity = String(o * (selected && !on ? 0.35 : 1))
    el.style.pointerEvents = o > 0.2 ? 'auto' : 'none'
  })
  // The button's bottom-centre is the anchor: a short leader line runs down to the
  // part, the number sits above it, and the name (when picked) sits above the number.
  return (
    <Html position={at} zIndexRange={on ? [40, 31] : [30, 0]} portal={sceneRefs.htmlPortal as RefObject<HTMLElement>}>
      <button
        ref={ref}
        tabIndex={-1}
        data-spot={spot}
        aria-label={`${n}: ${part.name}`}
        onClick={(e) => {
          e.stopPropagation()
          select(on ? null : id)
        }}
        className="flex flex-col items-center whitespace-nowrap"
        style={{ opacity: 0, transform: 'translate(-50%, -100%)' }}
      >
        {on && <span className="glass-strong mb-1 rounded-md px-2 py-1 font-mono text-xs text-white">{part.name}</span>}
        <span className="relative flex h-6 w-6 items-center justify-center">
          {on && <span className="sonar-ring absolute inset-0 rounded-full border-2" style={{ borderColor: part.color }} />}
          <span
            className="relative flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold transition-colors"
            style={
              on
                ? { background: part.color, color: '#0f1519', boxShadow: `0 0 16px ${part.color}` }
                : { background: 'rgba(15,21,25,0.92)', color: '#fff', border: `1.5px solid ${part.color}` }
            }
          >
            {n}
          </span>
        </span>
        <span className="h-4 w-px" style={{ background: part.color, opacity: 0.9 }} />
        <span className="h-1 w-1 rounded-full" style={{ background: part.color }} />
      </button>
    </Html>
  )
}

/* ------------------------------------------------------------------ */
/* Geometry helpers                                                    */
/* ------------------------------------------------------------------ */
function alongZ(g: THREE.BufferGeometry) {
  g.rotateX(Math.PI / 2)
  return g
}

function noseGeometry() {
  const pts: THREE.Vector2[] = []
  const NL = 140
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    pts.push(new THREE.Vector2(SLEEVE_R * S * Math.pow(1 - t, 0.62) + 0.0001, t * NL * S))
  }
  const g = new THREE.LatheGeometry(pts, 48)
  g.rotateX(-Math.PI / 2) // extends toward -z (bow)
  return g
}
function tailGeometry() {
  const pts: THREE.Vector2[] = []
  const TL = 46
  for (let i = 0; i <= 20; i++) {
    const t = i / 20
    pts.push(new THREE.Vector2(SLEEVE_R * S * Math.sqrt(Math.max(0, 1 - t * t * 0.82)) + 0.0001, t * TL * S))
  }
  const g = new THREE.LatheGeometry(pts, 48)
  g.rotateX(Math.PI / 2) // extends toward +z (stern)
  return g
}
function deckGeometry() {
  const w = 240
  const h = 230
  const r = 40
  const s = new THREE.Shape()
  s.moveTo(-w + r, -h)
  s.lineTo(w - r, -h)
  s.quadraticCurveTo(w, -h, w, -h + r)
  s.lineTo(w, h - r)
  s.quadraticCurveTo(w, h, w - r, h)
  s.lineTo(-w + r, h)
  s.quadraticCurveTo(-w, h, -w, h - r)
  s.lineTo(-w, -h + r)
  s.quadraticCurveTo(-w, -h, -w + r, -h)
  const g = new THREE.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false })
  g.scale(S, S, S)
  g.rotateX(Math.PI / 2) // shape y → boat y (z local)
  return g
}
function shellGeometry() {
  const sh = new THREE.Shape()
  sh.moveTo(-175, 86)
  sh.lineTo(-175, 165)
  sh.quadraticCurveTo(-170, 178, -150, 186)
  sh.lineTo(-127, 198)
  sh.lineTo(120, 198)
  sh.quadraticCurveTo(133, 198, 133, 186)
  sh.lineTo(133, 86)
  sh.lineTo(-175, 86)
  const g = new THREE.ExtrudeGeometry(sh, { depth: 150, bevelEnabled: true, bevelThickness: 12, bevelSize: 10, bevelSegments: 4, curveSegments: 16 })
  g.translate(0, 0, -75)
  g.scale(S, S, S)
  g.rotateY(-Math.PI / 2) // shape x → boat y (local z), depth → x
  return g
}
function finGeometry() {
  const fs = new THREE.Shape()
  fs.moveTo(0, 0)
  fs.lineTo(160, 0)
  fs.lineTo(138, 130)
  fs.quadraticCurveTo(110, 140, 78, 130)
  fs.lineTo(0, 0)
  const g = new THREE.ExtrudeGeometry(fs, { depth: 24, bevelEnabled: true, bevelThickness: 5, bevelSize: 4, bevelSegments: 3 })
  g.translate(0, 0, -12)
  g.scale(S, S, S)
  g.rotateY(-Math.PI / 2)
  return g
}

/* ------------------------------------------------------------------ */
/* Sub-assemblies                                                      */
/* ------------------------------------------------------------------ */
/**
 * Grab line: a bright orange rope along the outer side of a hull, hanging in three
 * shallow loops between four attachment points, for a person in the water to hold.
 */
const GRAB_Y = [-270, -90, 90, 270] // attachment points along the hull (mm)
const GRAB_Z = 14 // height of the attachment points above the pipe centre (mm)
const GRAB_SAG = 46 // how far each loop hangs (mm)
function grabLineGeometry(side: 1 | -1) {
  const xo = side * (HX + PR + 4)
  const pts: THREE.Vector3[] = []
  GRAB_Y.forEach((y, i) => {
    pts.push(new THREE.Vector3(...mm(xo, y, GRAB_Z)))
    if (i < GRAB_Y.length - 1) {
      const next = GRAB_Y[i + 1]
      const span = next - y
      // three points per loop give a soft, even sag
      pts.push(new THREE.Vector3(...mm(xo + side * 5, y + span * 0.25, GRAB_Z - GRAB_SAG * 0.75)))
      pts.push(new THREE.Vector3(...mm(xo + side * 7, y + span * 0.5, GRAB_Z - GRAB_SAG)))
      pts.push(new THREE.Vector3(...mm(xo + side * 5, y + span * 0.75, GRAB_Z - GRAB_SAG * 0.75)))
    }
  })
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal')
  return new THREE.TubeGeometry(curve, 96, 3.2 * S, 8, false) // about 6 mm rope
}

function GrabLine({ side, m }: { side: 1 | -1; m: Mats }) {
  const rope = useMemo(() => grabLineGeometry(side), [side])
  const xo = side * (HX + PR)
  return (
    <>
      <mesh geometry={rope}>
        <meshStandardMaterial color="#ff8a1f" roughness={0.75} emissive="#ff6a00" emissiveIntensity={0.25} />
      </mesh>
      {/* attachment points: small cleats on the outer side of the pipe */}
      {GRAB_Y.map((y) => (
        <mesh key={y} material={m.grey} position={mm(xo + side * 2, y, GRAB_Z)}>
          <boxGeometry args={[12 * S, 12 * S, 16 * S]} />
        </mesh>
      ))}
    </>
  )
}

function Hull({ side, m }: { side: 1 | -1; m: Mats }) {
  const nose = useMemo(noseGeometry, [])
  const tail = useMemo(tailGeometry, [])
  const pipe = useMemo(() => alongZ(new THREE.CylinderGeometry(PR * S, PR * S, PL * S, 48)), [])
  const sleeve = useMemo(() => alongZ(new THREE.CylinderGeometry(SLEEVE_R * S, SLEEVE_R * S, 30 * S, 48)), [])
  const x = side * HX
  return (
    <Part explode={[side * 0.42, -0.12, 0]}>
      <mesh geometry={pipe} material={m.pvc} position={mm(x, 0, 0)} />
      {/* reflective tape on the pipe bottoms */}
      <mesh position={mm(x, 0, -PR + 4)} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[PR * S + 0.003, PR * S + 0.003, 600 * S, 32, 1, true, Math.PI * 0.42, Math.PI * 0.16]} />
        <meshBasicMaterial color="#9fd8ff" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* nose cone + sleeve */}
      <mesh geometry={nose} material={m.coral} position={mm(x, -PL / 2, 0)} />
      <mesh geometry={sleeve} material={m.coral} position={mm(x, -PL / 2 + 15, 0)} />
      {/* tail cone + sleeve */}
      <mesh geometry={tail} material={m.coral} position={mm(x, PL / 2, 0)} />
      <mesh geometry={sleeve} material={m.coral} position={mm(x, PL / 2 - 15, 0)} />
      {/* hose clamps */}
      {[-250, -60, 250].map((y) => (
        <mesh key={y} position={mm(x, y, 0)} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[PR * S + 0.002, PR * S + 0.002, 12 * S, 32, 1, true]} />
          <meshStandardMaterial color="#c7ced6" metalness={0.9} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* saddles */}
      {[-190, 190].map((y) => (
        <mesh key={y} material={m.grey} position={mm(x, y, 64)}>
          <boxGeometry args={[60 * S, 28 * S, 50 * S]} />
        </mesh>
      ))}
      <GrabLine side={side} m={m} />
      {side === 1 && <Pin id="hulls" at={mm(x, -60, PR)} />}
      {side === 1 && <Pin id="grablines" at={mm(x + PR, 180, GRAB_Z)} />}
    </Part>
  )
}

function Thruster({ side, m }: { side: 1 | -1; m: Mats }) {
  const clamps = useContext(ThrusterClampsContext)
  const prop = useRef<THREE.Group>(null)
  const ring = useRef<THREE.MeshBasicMaterial>(null)
  const x = side * HX
  const ty = 300
  const tz = -111
  useFrame(({ clock }, dt) => {
    if (prop.current) prop.current.rotation.z += dt * 9 * side
    if (ring.current) {
      const p = 0.6 + 0.4 * Math.sin(clock.elapsedTime * 7 + side)
      ring.current.color.setRGB(0.3 * p, 0.65 * p, 1.3 * p)
    }
  })
  const can = useMemo(() => alongZ(new THREE.CylinderGeometry(25 * S, 25 * S, 110 * S, 32)), [])
  const shaft = useMemo(() => alongZ(new THREE.CylinderGeometry(6 * S, 6 * S, 24 * S, 16)), [])
  return (
    <Part explode={[side * 0.18, 0.32, 0.7]}>
      {/* mount */}
      <mesh material={m.grey} position={mm(x, ty, -76)}>
        <boxGeometry args={[72 * S, 60 * S, 62 * S]} />
      </mesh>
      {/* hose clamps around the can */}
      {clamps &&
        [-30, 30].map((dy) => (
        <mesh key={dy} position={mm(x, ty + dy, tz)} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[27 * S, 27 * S, 8 * S, 24, 1, true]} />
          <meshStandardMaterial color="#c7ced6" metalness={0.9} roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
        ))}
      <mesh geometry={can} material={m.black} position={mm(x, ty, tz)} />
      <mesh geometry={shaft} material={m.steel} position={mm(x, ty + 66, tz)} />
      {/* status ring */}
      <mesh position={mm(x, ty - 56, tz)} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[25 * S, 2.5 * S, 8, 32]} />
        <meshBasicMaterial ref={ring} color="#7fb3d5" toneMapped={false} />
      </mesh>
      {/* propeller */}
      <group ref={prop} position={mm(x, ty + 80, tz)}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} material={m.prop} rotation={[0, 0.35, (k * Math.PI * 2) / 3]}>
            <boxGeometry args={[9 * S, 30 * S, 2.5 * S]} />
          </mesh>
        ))}
      </group>
      {side === 1 && <Pin id="thrusters" at={mm(x, ty, -45)} />}
    </Part>
  )
}

/** where the LiDAR scanner stands on top of the shell, ahead of the fin (boat mm) */
export const LIDAR_AT: [number, number, number] = [0, -98, 198]

/** how far the electronics lift out of the box in the exploded view (scene units) */
const LIFT = 0.93

/** midway between the two searchlights, in the cabin's own coordinates */
const LAMPS_AT = mm(0, -195, 141)

function DeckAndCabin({ m }: { m: Mats }) {
  const deck = useMemo(deckGeometry, [])
  const shell = useMemo(shellGeometry, [])
  const fin = useMemo(finGeometry, [])
  const lightsMat = useRef<THREE.MeshBasicMaterial>(null)
  const spotL = useRef<THREE.SpotLight>(null)
  const spotR = useRef<THREE.SpotLight>(null)
  const aim = useContext(SearchlightAimContext)
  const aimA = useMemo(() => new THREE.Vector3(), [])
  const aimB = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => {
    const o = new THREE.Object3D()
    o.position.set(0, -0.3, -4)
    return o
  }, [])
  useFrame((_, dt) => {
    const on = useSiteStore.getState().lights ? 1 : 0
    if (lightsMat.current) {
      const c = lightsMat.current.color
      c.lerp(on ? new THREE.Color('#fff4c2') : new THREE.Color('#3a3a30'), 1 - Math.exp(-dt * 6))
    }
    for (const s of [spotL.current, spotR.current]) if (s) s.intensity = THREE.MathUtils.lerp(s.intensity, on * 14, 1 - Math.exp(-dt * 6))
    const p = target.parent
    if (aim && p) {
      // where the lamps are and which way the bow faces, in the world
      p.localToWorld(aimA.set(...LAMPS_AT))
      p.localToWorld(aimB.set(0, -0.3, -4))
      const fx = aimB.x - aimA.x
      const fz = aimB.z - aimA.z
      const fl = Math.hypot(fx, fz) || 1
      aim.ox = aimA.x
      aim.oz = aimA.z
      aim.fx = fx / fl
      aim.fz = fz / fl
      if (!aim.ready) {
        aim.x = aimB.x
        aim.z = aimB.z
        aim.ready = true
      }
      aim.power = (spotL.current?.intensity ?? 0) / 14
      // turn the lamps towards the aim point
      p.worldToLocal(aimB.set(aim.x, 0.02, aim.z))
      target.position.lerp(aimB, 1 - Math.exp(-dt * 8))
    }
  })
  return (
    <>
      {/* deck */}
      <Part explode={[0, 0.3, 0]}>
        <mesh geometry={deck} material={m.deck} position={[0, 86 * S, 0]} />
        {/* LED edge strip under the deck lip */}
        <mesh position={[0, 80 * S, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[232 * S, 1.6 * S, 6, 64]} />
          <meshBasicMaterial color="#5ab0ff" toneMapped={false} />
        </mesh>
        {/* rescue ring on the deck, starboard side */}
        <mesh position={mm(150, 60, 98)} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[95 * S, 22 * S, 12, 40]} />
          <meshStandardMaterial color="#ff7f66" roughness={0.6} />
        </mesh>
        <Pin id="deck" at={mm(225, -170, 86)} />
      </Part>

      {/* electronics box: the airtight food box lies flat on the deck,
          250 mm long (bow to stern) × 150 mm wide × 100 mm tall, under the shell.
          boxGeometry args are [across, up, along]; the deck top is at z = 86. */}
      <Part explode={[0, 0.62, 0]}>
        <mesh material={m.box} position={mm(0, 0, 86 + 50)}>
          <boxGeometry args={[150 * S, 100 * S, 250 * S]} />
        </mesh>
        <Pin id="box" at={mm(75, 60, 186)} />
      </Part>

      {/* what sits on the box floor. In the exploded view each item lifts out of the
          box and they fan out bow-to-stern in one row, so every pin is easy to read. */}
      {/* 12 V-to-5 V converter, near the bow end */}
      <Part explode={[0, LIFT, -0.444]}>
        <mesh material={m.pcb} position={mm(0, -80, 86 + 3)}>
          <boxGeometry args={[56 * S, 6 * S, 75 * S]} />
        </mesh>
        <Pin id="converter" at={mm(0, -80, 86 + 6)} />
      </Part>
      {/* 20 A fuse in its holder, on the battery lead */}
      <Part explode={[0, LIFT, -0.276]}>
        <mesh position={mm(-38, -20, 86 + 7)}>
          <boxGeometry args={[14 * S, 14 * S, 40 * S]} />
          <meshStandardMaterial color="#111418" roughness={0.5} />
        </mesh>
        <mesh position={mm(-38, -20, 86 + 15)}>
          <boxGeometry args={[8 * S, 3 * S, 14 * S]} />
          <meshBasicMaterial color="#facc15" toneMapped={false} />
        </mesh>
        <Pin id="fuse" at={mm(-38, -20, 86 + 17)} />
      </Part>
      {/* 3-cell battery pack, flat, port half */}
      <Part explode={[0, LIFT, -0.13]}>
        <mesh position={mm(-38, 50, 86 + 10)}>
          <boxGeometry args={[60 * S, 20 * S, 75 * S]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <Pin id="battery" at={mm(-38, 50, 86 + 20)} />
      </Part>
      {/* ESP32 screw-terminal board, flat, starboard half */}
      <Part explode={[0, LIFT, 0.214]}>
        <mesh material={m.esp} position={mm(35, 30, 86 + 7.5)}>
          <boxGeometry args={[70 * S, 15 * S, 55 * S]} />
        </mesh>
        {/* status LED on top of the board */}
        <mesh position={mm(48, 18, 86 + 15 + 3)}>
          <sphereGeometry args={[3 * S, 10, 10]} />
          <meshBasicMaterial color="#7fb3d5" toneMapped={false} />
        </mesh>
        <Pin id="esp32" at={mm(35, 30, 86 + 15)} />
      </Part>
      {/* two speed controllers (ESCs), one per thruster, at the stern end */}
      <Part explode={[0, LIFT, 0.36]}>
        {[20, 52].map((x) => (
          <mesh key={x} position={mm(x, 100, 86 + 5)}>
            <boxGeometry args={[25 * S, 10 * S, 45 * S]} />
            <meshStandardMaterial color="#7c3aed" roughness={0.5} />
          </mesh>
        ))}
        <Pin id="escs" at={mm(36, 100, 86 + 10)} />
      </Part>

      {/* coral shell + sensor visor */}
      <Part explode={[0, 1.38, 0]}>
        <mesh geometry={shell} material={m.coral} />
        <mesh material={m.glass} position={mm(0, -187, 141)}>
          <boxGeometry args={[130 * S, 3 * S, 56 * S]} />
        </mesh>
        {/* searchlights */}
        {[-47, 47].map((x, i) => (
          <group key={x}>
            <mesh position={mm(x, -190, 141)} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[11 * S, 11 * S, 4 * S, 24]} />
              <meshBasicMaterial ref={i === 0 ? lightsMat : undefined} color="#fff4c2" toneMapped={false} />
            </mesh>
            <spotLight
              ref={i === 0 ? spotL : spotR}
              position={mm(x, -195, 141)}
              target={target}
              angle={0.45}
              penumbra={0.7}
              intensity={14}
              distance={9}
              color="#fff1c2"
              decay={1.5}
            />
          </group>
        ))}
        <primitive object={target} />
        {/* camera + thermal sensor */}
        {[-17, 17].map((x) => (
          <mesh key={x} material={m.grey} position={mm(x, -190, 141)}>
            <boxGeometry args={[18 * S, 4 * S, 18 * S]} />
          </mesh>
        ))}
        <mesh position={mm(17, -193, 141)}>
          <circleGeometry args={[5 * S, 16]} />
          <meshBasicMaterial color="#ff2d55" toneMapped={false} />
        </mesh>
        {/* the heat sensor in the bow bezel: same number as the sonar float */}
        <Pin id="sensors" at={mm(17, -193, 152)} />
        {/* LiDAR scanner (RPLIDAR C1): a 360-degree puck on top of the shell */}
        <mesh position={mm(LIDAR_AT[0], LIDAR_AT[1], LIDAR_AT[2] + 10)}>
          <cylinderGeometry args={[28 * S, 30 * S, 20 * S, 32]} />
          <meshStandardMaterial color="#20262b" roughness={0.55} metalness={0.2} />
        </mesh>
        <mesh material={m.glass} position={mm(LIDAR_AT[0], LIDAR_AT[1], LIDAR_AT[2] + 30)}>
          <cylinderGeometry args={[26 * S, 26 * S, 20 * S, 32]} />
        </mesh>
        <mesh position={mm(LIDAR_AT[0], LIDAR_AT[1] - 26.5, LIDAR_AT[2] + 30)}>
          <boxGeometry args={[18 * S, 8 * S, 2 * S]} />
          <meshBasicMaterial color="#ff8a73" toneMapped={false} />
        </mesh>
        <Pin id="sensors" at={mm(LIDAR_AT[0], LIDAR_AT[1], LIDAR_AT[2] + 40)} />
      </Part>

      {/* dorsal fin (GPS lives under it) */}
      <Part explode={[0, 1.8, 0]}>
        <mesh geometry={fin} material={m.coral} position={mm(0, -70, 204)} />
        <mesh position={mm(0, 10, 215)}>
          <boxGeometry args={[25 * S, 25 * S, 6 * S]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
      </Part>
    </>
  )
}

function MarkerRack({ m }: { m: Mats }) {
  const disc = useRef<THREE.Mesh>(null)
  const discAngle = useRef(0)
  const lastCount = useRef(0)
  const RY = 314
  useFrame((_, dt) => {
    const n = useSiteStore.getState().markers.length
    if (n !== lastCount.current) {
      lastCount.current = n
      discAngle.current += Math.PI / 2
    }
    if (disc.current) disc.current.rotation.y = THREE.MathUtils.lerp(disc.current.rotation.y, discAngle.current, 1 - Math.exp(-dt * 6))
  })
  const markers = useSiteStore((s) => s.markers.length)
  const rackPlate = useMemo(() => new THREE.CylinderGeometry(84 * S, 84 * S, 6 * S, 48, 1, false, Math.PI / 2, Math.PI), [])
  return (
    <Part explode={[0, 0.42, 0.55]}>
      <mesh geometry={rackPlate} material={m.grey} position={mm(0, RY, 89)} />
      <mesh ref={disc} material={m.disc} position={mm(0, RY, 76)}>
        <cylinderGeometry args={[78 * S, 78 * S, 4 * S, 48]} />
      </mesh>
      {[22.5, 67.5, 112.5, 157.5].map((a, i) => {
        const rad = (a * Math.PI) / 180
        const loaded = i >= markers
        return (
          <group key={a}>
            <mesh material={m.grey} position={mm(Math.cos(rad) * 55, RY + Math.sin(rad) * 55 * 0.9 - 20, 122)}>
              <cylinderGeometry args={[11 * S, 11 * S, 60 * S, 20, 1, true]} />
            </mesh>
            {loaded && (
              <mesh position={mm(Math.cos(rad) * 55, RY + Math.sin(rad) * 55 * 0.9 - 20, 108)}>
                <sphereGeometry args={[6 * S, 10, 10]} />
                <meshBasicMaterial color="#ff2d55" toneMapped={false} />
              </mesh>
            )}
          </group>
        )
      })}
      {/* servo */}
      <mesh material={m.esp} position={mm(0, RY - 40, 98)}>
        <boxGeometry args={[24 * S, 14 * S, 24 * S]} />
      </mesh>
      {/* low shroud */}
      <mesh position={mm(0, RY + 10, 104)}>
        <boxGeometry args={[150 * S, 28 * S, 110 * S]} />
        <meshStandardMaterial color="#5b636b" transparent opacity={0.35} roughness={0.6} />
      </mesh>
      <Pin id="markers" at={mm(0, RY, 152)} />
    </Part>
  )
}

function SonarFloat({ m }: { m: Mats }) {
  const glow = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(({ clock }) => {
    const since = clock.elapsedTime - sceneRefs.lastPing
    const flash = Math.max(0, 1 - since * 2.2)
    if (glow.current) glow.current.color.setRGB(0.3 + flash, 0.5 + flash * 0.3, 1)
  })
  return (
    <Part explode={[0, -0.15, -0.55]}>
      <mesh material={m.grey} position={mm(0, -250, 48)}>
        <boxGeometry args={[16 * S, 16 * S, 80 * S]} />
      </mesh>
      <mesh material={m.black} position={mm(0, -277, 0)}>
        <sphereGeometry args={[32 * S, 32, 20]} />
      </mesh>
      <mesh position={mm(0, -277, -22)}>
        <sphereGeometry args={[12 * S, 16, 12]} />
        <meshBasicMaterial ref={glow} color="#7fb3d5" toneMapped={false} />
      </mesh>
      <pointLight position={mm(0, -277, -30)} color="#7fb3d5" intensity={1.2} distance={1.5} />
      <Pin id="sensors" at={mm(0, -277, 32)} />
    </Part>
  )
}

/* ------------------------------------------------------------------ */
/* Boat                                                                */
/* ------------------------------------------------------------------ */
/** Every sub-assembly of the boat, in boat-local coordinates (bow at -z). */
export function BoatParts() {
  const m = useMaterials()
  const rack = useContext(MarkerRackContext)
  return (
    <>
      <Hull side={-1} m={m} />
      <Hull side={1} m={m} />
      <Thruster side={-1} m={m} />
      <Thruster side={1} m={m} />
      <DeckAndCabin m={m} />
      {rack && <MarkerRack m={m} />}
      <SonarFloat m={m} />
      {/* the Pod itself is drawn by <Pod/> in world space; this is its numbered pin */}
      <Part explode={POD_EXPLODE}>
        <Pin id="pod" at={mm(POD_TOP_MM[0], POD_TOP_MM[1], POD_TOP_MM[2] + 8)} />
      </Part>
    </>
  )
}

const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
/** seconds since the Pod was dropped on the main site (a huge number with reduced motion: final state at once) */
const podSince = (at: number) => (REDUCED ? 1e6 : (performance.now() - at) / 1000)
const POD_MODEL = `${import.meta.env.BASE_URL}models/delphylax_pod.glb`
const podControl = (): PodControl => {
  const st = useSiteStore.getState()
  const at = st.podDropAt
  // in its own section the Pod is on show: lifted off the deck and turning slowly, until it is dropped
  return { show: true, dropped: at !== null, since: at === null ? 0 : podSince(at), reduce: REDUCED, spin: st.section === 'pod' }
}

export function DelphylaxModel() {
  const root = useRef<THREE.Group>(null)
  const emitPing = useSiteStore((s) => s.emitPing)
  const noseLocal = useMemo(() => new THREE.Vector3(...mm(0, -277, -20)), [])
  const sternLocal = useMemo(() => new THREE.Vector3(...mm(0, 330, 60)), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const back = useRef(0)

  useFrame(({ clock }, dt) => {
    const g = root.current
    if (!g) return
    const t = clock.elapsedTime
    const st = useSiteStore.getState()

    sceneRefs.exploded = THREE.MathUtils.lerp(sceneRefs.exploded, st.explodedOn ? 1 : 0, 1 - Math.exp(-dt * 3.2))

    // float at the waterline: pipe centre ≈ 16 mm above the water, gentle pitch/roll
    const depth = sceneRefs.depth01
    const waterY = 0.02
    g.position.y = waterY + 16 * S + Math.sin(t * 0.9) * 0.025 * (1 - depth * 0.6)
    g.rotation.z = Math.sin(t * 0.7) * 0.02
    g.rotation.x = Math.sin(t * 0.55 + 1) * 0.015
    // after the Pod is in the water the robot backs away from it
    const away = st.podDropAt === null ? 0 : THREE.MathUtils.smoothstep(podSince(st.podDropAt), 1.9, 5.4)
    back.current = REDUCED ? -2.9 * away : THREE.MathUtils.lerp(back.current, -2.9 * away, 1 - Math.exp(-dt * 5))
    g.position.x = back.current
    const yaw = -Math.PI / 2 + st.pointer.x * 0.1
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, yaw, 1 - Math.exp(-dt * 2))
    sceneRefs.heading = ((178 + st.pointer.x * 12 + 360) % 360 + 360) % 360

    g.updateMatrixWorld()
    tmp.copy(noseLocal).applyMatrix4(g.matrixWorld)
    sceneRefs.nose.copy(tmp)
    tmp.copy(sternLocal).applyMatrix4(g.matrixWorld)
    sceneRefs.stern.copy(tmp)
    sceneRefs.robot.copy(g.position)

    // autonomous sonar sweep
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
    <>
      <group ref={root} rotation={[0, -Math.PI / 2, 0]} onClick={onClick}>
        <BoatParts />
      </group>
      <Pod boat={root} control={podControl} url={POD_MODEL} />
    </>
  )
}
