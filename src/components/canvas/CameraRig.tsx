import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSiteStore } from '../../store/useSiteStore'
import { SECTIONS, MAX_DEPTH_M } from '../../data/research'
import { sceneRefs } from './sceneRefs'
import { SITE_LOOK } from '../../three/look'

interface Waypoint {
  pos: THREE.Vector3
  look: THREE.Vector3
  fov: number
}

const WAYPOINTS: Record<string, Waypoint> = {
  // the hero is Still C: low over the water, a long lens, the low light behind the boat
  hero: { pos: new THREE.Vector3(...SITE_LOOK.camera.pos), look: new THREE.Vector3(...SITE_LOOK.camera.look), fov: SITE_LOOK.camera.fov },
  // just under the surface, looking up at the hulls from the port quarter
  problem: { pos: new THREE.Vector3(-3.7, -0.5, 4.4), look: new THREE.Vector3(-1.5, -0.56, 0), fov: 44 },
  // surface level, exploded parts rise above
  how: { pos: new THREE.Vector3(2.5, 1.75, 5.3), look: new THREE.Vector3(0.22, 0.74, -0.05), fov: 40 },
  // ahead of the bow, looking back: the Pod lands in front and the boat backs away into the distance
  pod: { pos: new THREE.Vector3(4.3, 1.3, 2.7), look: new THREE.Vector3(-0.75, 0.15, 1.5), fov: 38 },
  // diver's view: hulls overhead, sonar field on the riverbed ahead
  sandbox: { pos: new THREE.Vector3(-0.2, -0.8, 7.6), look: new THREE.Vector3(3.0, -1.9, -0.6), fov: 50 },
  // the proof board is a solid band that hides the scene, so the camera spends it already at the Cost view:
  // when the band scrolls away, the boat is there on open water instead of an empty sea
  proof: { pos: new THREE.Vector3(0.2, 1.5, 5.9), look: new THREE.Vector3(-1.55, -0.25, 0), fov: 38 },
  cost: { pos: new THREE.Vector3(0.2, 1.5, 5.9), look: new THREE.Vector3(-1.55, -0.25, 0), fov: 38 },
}

// from the side the low light is behind, so the phone gets the light path on the water too
const HERO_PORTRAIT: Waypoint = { pos: new THREE.Vector3(4.45, 0.52, 3.6), look: new THREE.Vector3(-0.1, 0.88, 0), fov: 44 }

const ORDER = SECTIONS.map((s) => s.id)
/** how far through a section (0 to 1) the camera stays put, so the boat stays framed while the section is read */
const HOLD: Partial<Record<string, number>> = { how: 0.6, pod: 0.6, sandbox: 0.7 }

/**
 * Scroll-driven camera: section waypoints blended with smoothstep,
 * plus mouse parallax and a slow idle orbit so the robot can always be inspected.
 */
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(), [])
  const lookCur = useMemo(() => new THREE.Vector3(0, 0, 0), [])
  const posCur = useMemo(() => WAYPOINTS.hero.pos.clone(), [])
  const tmpPos = useMemo(() => new THREE.Vector3(), [])
  const tmpLook = useMemo(() => new THREE.Vector3(), [])
  const fovRef = useRef(40)

  useFrame(({ camera, clock, size }, dt) => {
    const st = useSiteStore.getState()
    // portrait screens: pull the camera back along its view line so the robot stays in frame
    const portrait = size.width < size.height
    const p = st.scrollProgress * (ORDER.length - 1) // 0..6 continuous
    // how much of the hero is still in view: 1 at the top of the page, 0 from the next section on
    const inHero = Math.max(0, 1 - p)
    const back = portrait ? 1.75 : size.width < 1100 ? 1.2 : 1
    const i = Math.min(ORDER.length - 2, Math.max(0, Math.floor(p)))
    // a tall section holds its own view for a while before the camera moves on to the next
    const hold = HOLD[ORDER[i]] ?? 0
    const f = THREE.MathUtils.smoothstep(Math.max(0, (p - i - hold) / (1 - hold)), 0, 1)
    const a = WAYPOINTS[ORDER[i]]
    const b = WAYPOINTS[ORDER[i + 1]]
    tmpPos.lerpVectors(a.pos, b.pos, f)
    tmpLook.lerpVectors(a.look, b.look, f)
    if (portrait) {
      // the desktop side-offsets push the boat out of a narrow frame: recentre it, and sit it low behind the lower text
      tmpLook.x *= 0.15
      tmpPos.x *= 0.4
      tmpLook.y += 0.7
    }
    if (back !== 1) tmpPos.sub(tmpLook).multiplyScalar(back).add(tmpLook)
    // taken apart, the boat is wider and taller: step back so every part and pin stays in the clear
    if (sceneRefs.exploded > 0.001) tmpPos.sub(tmpLook).multiplyScalar(1 + 0.4 * sceneRefs.exploded).add(tmpLook)
    let fov = THREE.MathUtils.lerp(a.fov, b.fov, f)
    if (portrait && inHero > 0) {
      // a phone's hero: the camera stays above the water, further back with a wider lens, and
      // tilts up so the boat floats low on the screen, in the gap between the words and the facts
      tmpPos.lerp(HERO_PORTRAIT.pos, inHero)
      tmpLook.lerp(HERO_PORTRAIT.look, inHero)
      fov = THREE.MathUtils.lerp(fov, HERO_PORTRAIT.fov, inHero)
    }

    // mouse parallax + idle orbit
    // with reduced motion the camera only follows the scroll: no drift, no pointer sway
    const t = REDUCED ? 0 : clock.elapsedTime
    const px = REDUCED ? 0 : st.pointer.x
    const py = REDUCED ? 0 : st.pointer.y
    const orbit = Math.sin(t * 0.12) * 0.25
    tmpPos.x += px * 0.55 + orbit
    // the hero camera sits just above the water: sway it less there, so it never dips under
    const sway = 1 - 0.7 * inHero
    tmpPos.y += (-py * 0.35 + Math.sin(t * 0.2) * 0.08) * sway
    tmpPos.z += Math.cos(t * 0.12) * 0.15

    const k = 1 - Math.exp(-dt * 2.4)
    posCur.lerp(tmpPos, k)
    lookCur.lerp(tmpLook, k)
    fovRef.current = THREE.MathUtils.lerp(fovRef.current, fov, k)

    camera.position.copy(posCur)
    target.copy(lookCur)
    camera.lookAt(target)
    const pc = camera as THREE.PerspectiveCamera
    if (Math.abs(pc.fov - fovRef.current) > 0.01) {
      pc.fov = fovRef.current
      pc.updateProjectionMatrix()
    }

    // fps estimate for the HUD
    if (dt > 0) sceneRefs.fps = THREE.MathUtils.lerp(sceneRefs.fps, 1 / dt, 0.05)

    // depth factor for environment
    const d01 = Math.min(1, Math.max(0, -st.depthM / MAX_DEPTH_M))
    sceneRefs.depth01 = THREE.MathUtils.lerp(sceneRefs.depth01, d01, 1 - Math.exp(-dt * 3))
  })
  return null
}
