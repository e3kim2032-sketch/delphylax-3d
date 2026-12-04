import gsap from 'gsap'
import * as THREE from 'three'
import { REST, VIEW, addLights, buildKnight, frameCamera, makeEnvironment, type Pose } from './model'

/**
 * The knight, alive. `mountKnight(host)` draws the 3D knight on a canvas inside the crest
 * (`host`, the .crest element) and keeps it moving on the page's one loop (the ticker in
 * src/motion/engine.ts):
 *
 *   - it breathes, the cape and the plume move, the eyes blink;
 *   - its head and eyes follow the pointer;
 *   - pointed at (its button is hovered or focused), it smiles and lifts a hand;
 *   - when the menu's flood strikes (the crest gets a "dlx:brace" event), it turns into the
 *     blow, thrusts the shield out, is driven back, and holds.
 *
 * It draws only while it can be seen. The caller only mounts it when motion is allowed;
 * `still: true` draws one frame at rest (the tool that makes the still picture uses it).
 * Returns a function that removes it.
 */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))

/** the brace, as [seconds, thrust, grit, squash, glow]: out to meet the water, driven back, holds, eases */
const BRACE: [number, number, number, number, number][] = [
  [0, 0, 0, 0, 1],
  [0.2, 0.55, 1, 0, 1.1],
  [0.32, 1, 1, 0, 1.25],
  [0.38, 1, 1, 0.2, 2.4],
  [0.5, -0.7, 1, 1, 1.9],
  [0.68, 0.3, 0.9, -0.25, 1.3],
  [0.86, -0.08, 0.5, 0.08, 1.1],
  [1.1, 0, 0, 0, 1],
]
const smooth = (x: number) => x * x * (3 - 2 * x)
function braceAt(s: number, k: 1 | 2 | 3 | 4): number {
  if (s <= 0) return BRACE[0][k]
  for (let i = 1; i < BRACE.length; i++) {
    if (s <= BRACE[i][0]) {
      const a = BRACE[i - 1]
      const b = BRACE[i]
      return a[k] + (b[k] - a[k]) * smooth((s - a[0]) / (b[0] - a[0]))
    }
  }
  return BRACE[BRACE.length - 1][k]
}

export function mountKnight(host: HTMLElement, opts: { still?: boolean; pose?: Partial<Pose> } = {}): () => void {
  const canvas = document.createElement('canvas')
  canvas.className = 'crest__live'
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: !!opts.still })
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1
  const scene = new THREE.Scene()
  const env = makeEnvironment(renderer)
  scene.environment = env
  addLights(scene)
  const knight = buildKnight()
  scene.add(knight.root)
  const camera = new THREE.PerspectiveCamera(VIEW.fov, 1, 0.5, 100)
  host.appendChild(canvas)

  let w = 0
  let h = 0
  const size = () => {
    const r = canvas.getBoundingClientRect()
    // the crest may be scaled by its own animations: measure the laid-out size, not the painted one
    const cw = canvas.offsetWidth || r.width
    const ch = canvas.offsetHeight || r.height
    if (!cw || !ch || (cw === w && ch === h)) return
    w = cw
    h = ch
    // a small crest is drawn with more pixels than it shows, so its edges stay clean
    const ratio = clamp(520 / cw, Math.min(window.devicePixelRatio || 1, 2), 3)
    renderer.setPixelRatio(ratio)
    renderer.setSize(cw, ch, false)
    camera.aspect = cw / ch
    frameCamera(camera)
  }
  const ro = new ResizeObserver(size)
  ro.observe(canvas)
  size()

  const base: Pose = { ...REST, ...opts.pose }
  const pose: Pose = { ...base }
  if (opts.still) {
    knight.pose(pose)
    renderer.render(scene, camera)
    host.dataset.live = '1'
    return () => {
      ro.disconnect()
      knight.dispose()
      env.dispose()
      renderer.dispose()
      canvas.remove()
      delete host.dataset.live
    }
  }

  // the pointer, in window pixels
  const ptr = { x: window.innerWidth * 0.62, y: window.innerHeight * 0.45, at: 0 }
  const onMove = (e: PointerEvent) => {
    ptr.x = e.clientX
    ptr.y = e.clientY
    ptr.at = performance.now()
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  const button = host.closest('button')
  let braceFrom = -1
  const onBrace = () => {
    braceFrom = performance.now()
  }
  host.addEventListener('dlx:brace', onBrace)

  let last = performance.now()
  let nextBlink = last + 1600 + Math.random() * 2200
  let blinkFrom = -1
  let twice = false
  let seen = true
  let inView = true
  const io = new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting
  })
  io.observe(canvas)
  let checked = 0
  let drawn = false
  const frame = () => {
    const now = performance.now()
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    // only while it can be seen (the crest at the window's edge is hidden while the menu is open, and on small screens)
    if (now - checked > 250) {
      checked = now
      const el = canvas as HTMLElement & { checkVisibility?: (o?: object) => boolean }
      seen = !document.hidden && (el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : canvas.getClientRects().length > 0)
      if (seen) size()
    }
    if (!seen || !inView || !w) return
    pose.t += dt

    // where to look: at the pointer; after a while with no pointer, out at the page
    const r = canvas.getBoundingClientRect()
    const idle = now - ptr.at > 6000
    const tx = idle ? 0.25 + Math.sin(pose.t * 0.35) * 0.3 : clamp((ptr.x - (r.left + r.width / 2)) / (window.innerWidth * 0.45), -1, 1)
    const ty = idle ? Math.sin(pose.t * 0.27) * 0.15 : clamp(-(ptr.y - (r.top + r.height * 0.42)) / (window.innerHeight * 0.5), -1, 1)
    pose.lookX = damp(pose.lookX, tx, 5, dt)
    pose.lookY = damp(pose.lookY, ty, 5, dt)

    // blinking: now and then, sometimes twice
    if (blinkFrom < 0 && now > nextBlink) {
      blinkFrom = now
      twice = Math.random() < 0.22
    }
    let blink = 0
    if (blinkFrom >= 0) {
      const b = (now - blinkFrom) / 150
      if (b >= 1) {
        blinkFrom = twice ? now + 90 : -1
        if (twice) twice = false
        else nextBlink = now + 2200 + Math.random() * 3600
      } else if (b > 0) blink = Math.sin(b * Math.PI)
    }

    // pointed at
    const over = button ? button.matches(':hover') || button.matches(':focus-visible') : Math.hypot(ptr.x - (r.left + r.width / 2), ptr.y - (r.top + r.height / 2)) < r.width * 0.42 && !idle
    pose.happy = damp(pose.happy, over && braceFrom < 0 ? 1 : 0, 9, dt)
    // pointed at (or, for one that is not a button, when the pointer comes close), it waves
    pose.wave = damp(pose.wave, over && braceFrom < 0 ? 1 : 0, 9, dt)

    // the blow
    if (braceFrom >= 0) {
      const s = (now - braceFrom) / 1000
      if (s > 1.1) braceFrom = -1
      pose.thrust = braceAt(s, 1)
      pose.grit = braceAt(s, 2)
      pose.squash = braceAt(s, 3)
      pose.glow = braceAt(s, 4)
    } else {
      pose.thrust = damp(pose.thrust, 0, 10, dt)
      pose.grit = damp(pose.grit, 0, 10, dt)
      pose.squash = damp(pose.squash, 0, 10, dt)
      pose.glow = 1 + Math.sin(pose.t * 1.7) * 0.08
    }
    pose.blink = Math.max(blink, 0)

    knight.pose(pose)
    renderer.render(scene, camera)
    if (!drawn) {
      drawn = true
      host.dataset.live = '1'
    }
  }
  gsap.ticker.add(frame)

  return () => {
    gsap.ticker.remove(frame)
    io.disconnect()
    window.removeEventListener('pointermove', onMove)
    host.removeEventListener('dlx:brace', onBrace)
    ro.disconnect()
    knight.dispose()
    env.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    delete host.dataset.live
  }
}

/** where the shield's face is in a crest's box, as fractions of the box (for the menu's opening scene) */
export { VIEW }
