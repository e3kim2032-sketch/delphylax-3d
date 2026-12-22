import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSiteStore } from '../../store/useSiteStore'
import { SECTIONS, MAX_DEPTH_M } from '../../data/research'
import { sceneRefs } from './sceneRefs'
import { SITE_LOOK } from '../../three/look'
import { motion } from '../../motion/engine'
import { film } from '../../three/film'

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
  // astern, looking forward: the Pod is let down off the back in front of the camera and the robot moves off into the distance
  pod: { pos: new THREE.Vector3(-4.4, 1.35, 2.2), look: new THREE.Vector3(0.2, 0.05, -1.1), fov: 38 },
  // what's next: back up over the water: the Pod glowing where it was let go, and the robot that backed away from it
  next: { pos: new THREE.Vector3(1.0, 1.55, 6.6), look: new THREE.Vector3(1.05, -0.3, 0), fov: 38 },
}

// from the side the low light is behind, so the phone gets the light path on the water too
const HERO_PORTRAIT: Waypoint = { pos: new THREE.Vector3(4.45, 0.52, 3.6), look: new THREE.Vector3(-0.1, 0.88, 0), fov: 44 }
/*
  A phone's Pod chapter. A narrow frame cuts the robot off at its edge, so the camera stands
  further back, astern and low over the water: the robot, the Pod hanging off its back, the
  spot where it is let down and the path the robot moves off along (to x = 2.6) all sit in
  the top of the screen, between the header and the chapter's words, with the horizon in view.
*/
const POD_PORTRAIT: Waypoint = { pos: new THREE.Vector3(-8, 0.7, 2.6), look: new THREE.Vector3(0.6, -1.15, -0.2), fov: 40 }

const ORDER = SECTIONS.map((s) => s.id)
const POD_AT = ORDER.indexOf('pod')
/** how far through a section (0 to 1) the camera stays put, so the boat stays framed while the section is read */
const HOLD: Partial<Record<string, number>> = { how: 0.6, pod: 0.6 }

/**
 * Scroll-driven camera: section waypoints blended with smoothstep,
 * plus mouse parallax and a slow idle orbit so the robot can always be inspected.
 */
const REDUCED = typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(), [])
  const lookCur = useMemo(() => WAYPOINTS.hero.look.clone(), [])
  // the opening: the camera starts further back and higher, and glides in to the hero view
  // (once per visit, only from the top of the page, never with reduced motion)
  const intro = useMemo(() => !REDUCED && !document.documentElement.classList.contains('no-intro') && window.scrollY < 40, [])
  const age = useRef(0)
  const posCur = useMemo(() => {
    const p = WAYPOINTS.hero.pos.clone()
    if (intro) p.sub(WAYPOINTS.hero.look).multiplyScalar(1.75).add(WAYPOINTS.hero.look).setY(p.y + 1.25)
    return p
  }, [intro])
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
    // on a wide screen "How it works" plays as a film, part by part: the boat stays framed almost to its end
    // as a film, the page's own clock decides when the camera travels: no holds here
    const hold = film.on ? 0 : ORDER[i] === 'how' && !REDUCED && size.width >= 1024 ? 0.93 : (HOLD[ORDER[i]] ?? 0)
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
    // a phone in the Pod chapter takes its own shot, blended in as the chapter comes, and keeps it for
    // the last chapter, so the Pod and the robot that backed away from it stay above the links
    const inPod = portrait ? (p >= POD_AT ? 1 : Math.max(0, 1 - (POD_AT - p))) : 0
    if (inPod > 0) {
      tmpPos.lerp(POD_PORTRAIT.pos, inPod)
      tmpLook.lerp(POD_PORTRAIT.look, inPod)
    }
    // taken apart, the boat is wider and taller: step back so every part and pin stays in the clear
    if (sceneRefs.exploded > 0.001) tmpPos.sub(tmpLook).multiplyScalar(1 + 0.4 * sceneRefs.exploded).add(tmpLook)
    // in the film every shot creeps in: the camera closes on what it is looking at by a few percent
    if (film.on && !REDUCED) {
      // while the boat is apart the camera keeps travelling round it, closer in, so each part is seen from its own side
      if (ORDER[i] === 'how') {
        const wgt = THREE.MathUtils.smoothstep(film.push, 0, 0.1) * (1 - f)
        const ang = (film.push - 0.5) * 1.5 * wgt
        tmpPos.sub(tmpLook)
        const cx = tmpPos.x * Math.cos(ang) - tmpPos.z * Math.sin(ang)
        const cz = tmpPos.x * Math.sin(ang) + tmpPos.z * Math.cos(ang)
        tmpPos.set(cx, tmpPos.y, cz).multiplyScalar(1 - 0.22 * wgt).add(tmpLook)
      }
      tmpPos.sub(tmpLook).multiplyScalar(1 - 0.085 * film.push).add(tmpLook)
      // and sinks a little through the shot, as the page scrolls down
      tmpPos.y += (0.5 - film.push) * 0.2 * (1 - 0.6 * inHero)
    }
    let fov = THREE.MathUtils.lerp(a.fov, b.fov, f)
    if (inPod > 0) fov = THREE.MathUtils.lerp(fov, POD_PORTRAIT.fov, inPod)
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
    // the pointer comes from the page's one motion loop, so the scene and the page sway together
    const px = REDUCED ? 0 : motion.on ? motion.px : st.pointer.x
    const py = REDUCED ? 0 : motion.on ? motion.py : st.pointer.y
    // the film never holds still: its idle drift is wider
    // the film moves up and down, not side to side: its sideways drift is small
    const orbit = Math.sin(t * 0.12) * (film.on ? 0.12 : 0.25)
    tmpPos.x += px * 0.55 + orbit
    // the hero camera sits just above the water: sway it less there, so it never dips under
    const sway = 1 - 0.7 * inHero
    tmpPos.y += (-py * 0.35 + Math.sin(t * 0.2) * 0.08) * sway
    tmpPos.z += Math.cos(t * 0.12) * 0.15

    age.current += dt
    // the opening glide is slower than the camera's usual follow
    const k = 1 - Math.exp(-dt * (intro && age.current < 3.2 ? 1.15 : 2.4))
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
