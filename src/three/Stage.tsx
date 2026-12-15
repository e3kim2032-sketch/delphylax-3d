import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import * as THREE from 'three'
import { BoatParts, MarkerRackContext, PinsContext, ThrusterClampsContext, mm, LIDAR_AT, BOAT_S } from '../components/canvas/DelphylaxModel'
import { Pod, POD_CORAL, POD_ORIENT, usePodGeometry } from '../components/canvas/Pod'
import type { PartId } from '../data/research'
import { Sea, CastShadows } from './Sea'
import type { Look, V3 } from './look'

/**
 * The 3D stage of the site's pages: the canvas, the studio reflections, the sea and
 * lights of one `Look`, a camera, and whatever boat the page puts in it.
 */

function Camera({ pos, look, fov }: { pos: V3; look: V3; fov: number }) {
  const target = useMemo(() => new THREE.Vector3(...look), [look])
  useFrame(({ camera }) => {
    camera.position.set(pos[0], pos[1], pos[2])
    camera.lookAt(target)
    const pc = camera as THREE.PerspectiveCamera
    if (Math.abs(pc.fov - fov) > 0.01) {
      pc.fov = fov
      pc.updateProjectionMatrix()
    }
  })
  return null
}

function EnvStrength({ value }: { value: number }) {
  const { scene } = useThree()
  useEffect(() => {
    scene.environmentIntensity = value
  }, [scene, value])
  return null
}

/**
 * `orbit`: the reader may turn the view by dragging (no zoom, no pan, never under the
 * water). `turnTo` is an angle around the boat the view eases to, for example when
 * another part is ringed; a drag always wins.
 */
function Orbit({ target, turnTo, still, distance }: { target: V3; turnTo: number | null; still: boolean; distance: number }) {
  const ref = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const goal = useRef<number | null>(null)
  // a tall, narrow panel sees less to the sides: stand further back, so the whole boat stays in frame
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height))
  const d = distance * Math.max(1, Math.min(1.9, 0.84 / aspect))
  useEffect(() => {
    goal.current = turnTo
  }, [turnTo])
  useFrame((_, dt) => {
    const c = ref.current
    const g = goal.current
    if (!c || g === null) return
    const now = c.getAzimuthalAngle()
    let d = g - now
    while (d > Math.PI) d -= Math.PI * 2
    while (d < -Math.PI) d += Math.PI * 2
    if (still || Math.abs(d) < 0.004) {
      c.setAzimuthalAngle(g)
      goal.current = null
    } else c.setAzimuthalAngle(now + d * (1 - Math.exp(-dt * 6)))
    c.update()
  })
  return (
    <OrbitControls
      ref={ref}
      target={target}
      enableZoom={false}
      enablePan={false}
      minDistance={d}
      maxDistance={d}
      enableDamping={!still}
      minPolarAngle={0.5}
      maxPolarAngle={1.38}
      rotateSpeed={0.7}
      onStart={() => {
        goal.current = null
      }}
    />
  )
}

export function Stage({
  look,
  camera = look.camera,
  children,
  className = 'fixed inset-0 z-0',
  orbit = false,
  turnTo = null,
  still = false,
}: {
  look: Look
  camera?: Look['camera']
  children: ReactNode
  className?: string
  orbit?: boolean
  turnTo?: number | null
  still?: boolean
}) {
  return (
    <div className={className} aria-hidden>
      <Canvas
        frameloop={still ? 'demand' : 'always'}
        shadows={look.sun.shadows}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false }}
        camera={{ fov: camera.fov, near: 0.1, far: 160, position: camera.pos }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = look.exposure
          gl.setClearColor('#0f1519')
        }}
      >
        {orbit ? (
          <Orbit target={camera.look} turnTo={turnTo} still={still} distance={Math.hypot(camera.pos[0] - camera.look[0], camera.pos[1] - camera.look[1], camera.pos[2] - camera.look[2])} />
        ) : (
          <Camera pos={camera.pos} look={camera.look} fov={camera.fov} />
        )}
        {/* procedural reflections: no outside file to fail */}
        <Environment resolution={256} frames={1}>
          <Lightformer form="ring" intensity={3} color="#8fb6d2" position={[0, 5, -4]} scale={8} />
          <Lightformer form="rect" intensity={1.6} color="#ff8a73" position={[-6, 1, 2]} rotation={[0, Math.PI / 2, 0]} scale={[6, 2, 1]} />
          <Lightformer form="rect" intensity={2} color="#7fb3d5" position={[6, 0.5, 2]} rotation={[0, -Math.PI / 2, 0]} scale={[6, 1.5, 1]} />
          <Lightformer form="circle" intensity={1.5} color="#ffffff" position={[2, 6, 3]} scale={3} />
          <Lightformer form="rect" intensity={0.8} color="#1e3a8a" position={[0, -5, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[10, 10, 1]} />
        </Environment>
        <EnvStrength value={look.env} />
        <Sea look={look} />
        {children}
        <CastShadows on={look.sun.shadows} />
        <EffectComposer multisampling={4} enableNormalPass={false}>
          <Bloom intensity={look.bloom.intensity} luminanceThreshold={look.bloom.threshold} luminanceSmoothing={0.3} mipmapBlur radius={0.65} />
          <Vignette eskil={false} offset={0.22} darkness={look.vignette} />
        </EffectComposer>
      </Canvas>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* A boat that only floats: no pins, no pings, the Pod on its deck       */
/* ------------------------------------------------------------------ */
/** the Pod's CAD file, relative to the site root */
const POD_FILE = 'models/delphylax_pod.glb'
const DOCKED = () => ({ show: true, dropped: false, since: 0, reduce: true })

/**
 * `root` is the path from the page back to the site root ("./" on Robot, "../" elsewhere). The Pod's file is
 * fetched from there, so it loads on every page of the built site. (React context does not reach inside the
 * canvas, so the page passes it in.)
 */
export function FloatingBoat({ yaw = -Math.PI / 2, still = false, boatRef, root = './' }: { yaw?: number; still?: boolean; boatRef?: RefObject<THREE.Group | null>; root?: string }) {
  const own = useRef<THREE.Group>(null)
  const boat = boatRef ?? own
  useFrame(({ clock }) => {
    const g = boat.current
    if (!g) return
    const t = still ? 0 : clock.elapsedTime
    // pipe centre about 16 mm above the water, with a gentle pitch and roll
    g.position.y = 0.02 + 16 * BOAT_S + Math.sin(t * 0.9) * 0.025
    g.rotation.set(Math.sin(t * 0.55 + 1) * 0.015, yaw, Math.sin(t * 0.7) * 0.02)
  })
  return (
    <>
      <group ref={boat} rotation={[0, yaw, 0]}>
        <PinsContext.Provider value={false}>
          {/* the thruster body spins, so it is not clamped: the site's boat is drawn without those clamps */}
          <ThrusterClampsContext.Provider value={false}>
            {/* the marker dropper is no longer on the robot */}
            <MarkerRackContext.Provider value={false}>
              <BoatParts />
            </MarkerRackContext.Provider>
          </ThrusterClampsContext.Provider>
        </PinsContext.Provider>
      </group>
      <Pod boat={boat} control={DOCKED} url={`${root}${POD_FILE}`} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* The Pod on its own: the real CAD file, large, floating                */
/* ------------------------------------------------------------------ */
/**
 * The Delphylax Pod alone on the water, drawn from its own CAD file
 * (public/models/delphylax_pod.glb) and nothing else. It is shown about as long as the
 * boat is, so its fin, tail and lettering can be seen; the page says which model this is.
 */
export function PodAlone({ still = false, root = './' }: { still?: boolean; root?: string }) {
  const g = useRef<THREE.Group>(null)
  const geo = usePodGeometry(`${root}${POD_FILE}`)
  const skin = useMemo(() => new THREE.MeshPhysicalMaterial({ color: POD_CORAL, roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, envMapIntensity: 0.9 }), [])
  useFrame(({ clock }) => {
    const grp = g.current
    if (!grp) return
    const t = still ? 0 : clock.elapsedTime
    grp.position.y = 0.46 + Math.sin(t * 0.9) * 0.03
    grp.rotation.set(Math.sin(t * 0.55 + 1) * 0.02, -Math.PI / 2, Math.sin(t * 0.7) * 0.03)
  })
  return <group ref={g}>{geo && <mesh geometry={geo} material={skin} rotation={POD_ORIENT} scale={BOAT_S * 2.5} castShadow receiveShadow />}</group>
}

/* ------------------------------------------------------------------ */
/* Any CAD file on its own (the old versions)                            */
/* ------------------------------------------------------------------ */
/**
 * One of Eddie's own CAD files, drawn as it is: GLB or glTF (with its own materials), or
 * STL or OBJ (which carry no colour, so they are drawn in one plain light grey: the page
 * never guesses what colour a version was). The model is centred and scaled to fit the
 * stage, whatever units its file used, and set on the water. CAD programs write
 * their files Z-up (Eddie's GLB of the Pod is too), so every file is turned to stand upright.
 */
export function CadAlone({ url, still = false }: { url: string; still?: boolean }) {
  const g = useRef<THREE.Group>(null)
  const [model, setModel] = useState<THREE.Object3D | null>(null)
  useEffect(() => {
    let alive = true
    const kind = (url.split('.').pop() || '').toLowerCase()
    const grey = new THREE.MeshStandardMaterial({ color: '#cfd8de', roughness: 0.55, metalness: 0.05 })
    const load = async (): Promise<THREE.Object3D> => {
      if (kind === 'stl') {
        const { STLLoader } = await import('three/examples/jsm/loaders/STLLoader.js')
        const geo = await new STLLoader().loadAsync(url)
        geo.computeVertexNormals()
        const mesh = new THREE.Mesh(geo, grey)
        mesh.rotation.x = -Math.PI / 2
        return mesh
      }
      if (kind === 'obj') {
        const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js')
        const obj = await new OBJLoader().loadAsync(url)
        obj.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = grey
        })
        obj.rotation.x = -Math.PI / 2
        return obj
      }
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js')
      const scene = (await new GLTFLoader().loadAsync(url)).scene
      // Eddie's CAD program writes its GLB files Z-up, as it did the Pod's: stand them upright like the others
      scene.rotation.x = -Math.PI / 2
      return scene
    }
    load()
      .then((obj) => {
        if (!alive) return
        // centre it, stand it on the water, and scale it to fit the stage's window: about the
        // boat's length across from any side, and never taller than the window shows
        const holder = new THREE.Group()
        holder.add(obj)
        const box = new THREE.Box3().setFromObject(holder)
        const size = box.getSize(new THREE.Vector3())
        const mid = box.getCenter(new THREE.Vector3())
        const k = Math.min(2.1 / Math.max(Math.hypot(size.x, size.z), 1e-6), 1.55 / Math.max(size.y, 1e-6))
        obj.position.sub(mid)
        holder.scale.setScalar(k)
        holder.position.y = (size.y * k) / 2 - 0.04
        holder.traverse((o) => {
          o.castShadow = true
          o.receiveShadow = true
        })
        setModel(holder)
      })
      .catch((err) => console.warn('A version\'s CAD file did not load:', url, err))
    return () => {
      alive = false
    }
  }, [url])
  useFrame(({ clock }) => {
    if (!g.current) return
    const t = still ? 0 : clock.elapsedTime
    g.current.position.y = Math.sin(t * 0.9) * 0.02
    g.current.rotation.y = still ? 0 : Math.sin(t * 0.25) * 0.1
  })
  return <group ref={g}>{model && <primitive object={model} />}</group>
}

/* ------------------------------------------------------------------ */
/* Halo rings on one part of the boat                                    */
/* ------------------------------------------------------------------ */
/** where the rings sit for each part id, in the boat's own coordinates (the pitch stage uses the same spots) */
const HALO_AT: Partial<Record<PartId, { at: V3; r: number }[]>> = {
  hulls: [
    { at: mm(-210, -440, 0), r: 0.2 },
    { at: mm(210, -440, 0), r: 0.2 },
  ],
  deck: [{ at: mm(0, 60, 62), r: 0.5 }],
  box: [{ at: mm(0, 20, 130), r: 0.34 }],
  esp32: [{ at: mm(35, 30, 96), r: 0.15 }],
  battery: [{ at: mm(-40, 30, 96), r: 0.15 }],
  escs: [{ at: mm(36, 100, 96), r: 0.15 }],
  thrusters: [
    { at: mm(-210, 310, -111), r: 0.17 },
    { at: mm(210, 310, -111), r: 0.17 },
  ],
  sensors: [
    { at: mm(0, -192, 141), r: 0.22 },
    { at: mm(0, -277, -6), r: 0.17 },
    { at: mm(LIDAR_AT[0], LIDAR_AT[1], LIDAR_AT[2] + 24), r: 0.15 },
  ],
}

function Ring({ at, r, boat, still }: { at: V3; r: number; boat: RefObject<THREE.Group | null>; still: boolean }) {
  const g = useRef<THREE.Group>(null)
  const pulse = useRef<THREE.Mesh>(null)
  const outer = useRef<THREE.MeshBasicMaterial>(null)
  const v = useMemo(() => new THREE.Vector3(), [])
  useFrame(({ camera, clock }) => {
    const grp = g.current
    const b = boat.current
    if (!grp || !b) return
    v.set(at[0], at[1], at[2])
    b.localToWorld(v)
    grp.position.copy(v)
    grp.quaternion.copy(camera.quaternion)
    const ph = still ? 0.45 : (clock.elapsedTime * 0.6) % 1
    if (pulse.current) pulse.current.scale.setScalar(1 + ph * 0.9)
    if (outer.current) outer.current.opacity = (1 - ph) * 0.7
  })
  return (
    <group ref={g} scale={r}>
      <mesh renderOrder={30}>
        <ringGeometry args={[0.91, 1, 72]} />
        <meshBasicMaterial color="#ff8a73" transparent depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={pulse} renderOrder={30}>
        <ringGeometry args={[0.95, 1, 72]} />
        <meshBasicMaterial ref={outer} color="#ffb4a6" transparent opacity={0.5} depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** The halo on one part. `part` null draws nothing. */
export function Halos({ part, boat, still = false }: { part: PartId | null; boat: RefObject<THREE.Group | null>; still?: boolean }) {
  const spots = part ? (HALO_AT[part] ?? []) : []
  return (
    <>
      {spots.map((s, i) => (
        <Ring key={`${part}-${i}`} at={s.at} r={s.r} boat={boat} still={still} />
      ))}
    </>
  )
}
