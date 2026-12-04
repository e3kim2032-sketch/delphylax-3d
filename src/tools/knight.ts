import * as THREE from 'three'
import { mountKnight } from '../ui/knight/live'
import { REST, VIEW, addLights, buildKnight, frameCamera, makeEnvironment, type Pose } from '../ui/knight/model'

/**
 * Development tool, not part of the built site: the 3D knight on its own (see
 * tools/knight.html). `?pose=` draws one frame of a given pose, for looking at the
 * expressions: blink, happy, grit, thrust, back, left, right.
 */
const q = new URLSearchParams(window.location.search)
const stage = document.getElementById('stage')!
document.body.dataset.on = q.get('on') ?? (q.get('still') ? '' : 'navy')

const POSES: Record<string, Partial<Pose>> = {
  rest: {},
  blink: { blink: 1 },
  happy: { happy: 1, lookX: -0.3 },
  grit: { grit: 1, thrust: 1, glow: 1.3 },
  back: { grit: 1, thrust: -0.7, squash: 1, glow: 1.9 },
  left: { lookX: -1, lookY: 0.2 },
  right: { lookX: 1, lookY: -0.4 },
  wave: { wave: 1, happy: 1, turn: 0 },
  sit: { sit: 1, turn: 0.5, t: 1.1 },
  walk: { walk: 1, step: 1.2, turn: 0.9 },
  hop: { hop: 0.35, happy: 1, turn: 0 },
}

if (q.get('pose')) {
  // a row of fixed poses, each drawn once
  for (const name of q.get('pose')!.split(',')) {
    const host = document.createElement('span')
    host.className = 'crest'
    host.style.fontSize = `${q.get('size') ?? 260}px`
    stage.appendChild(host)
    const canvas = document.createElement('canvas')
    host.appendChild(canvas)
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.NeutralToneMapping
    renderer.toneMappingExposure = 1
    renderer.setPixelRatio(2)
    renderer.setSize(canvas.offsetWidth, canvas.offsetHeight, false)
    const scene = new THREE.Scene()
    scene.environment = makeEnvironment(renderer)
    addLights(scene)
    const knight = buildKnight()
    scene.add(knight.root)
    const camera = new THREE.PerspectiveCamera(VIEW.fov, canvas.offsetWidth / canvas.offsetHeight, 0.5, 100)
    frameCamera(camera)
    knight.pose({ ...REST, t: 0.4, ...POSES[name] })
    renderer.render(scene, camera)
    // where the shield's face is, as fractions of the crest's box
    knight.root.updateMatrixWorld(true)
    const at = knight.shieldAt(new THREE.Vector3()).project(camera)
    const bleed = VIEW.bleed
    host.dataset.shield = `${(((at.x + 1) / 2) * bleed - (bleed - 1) / 2).toFixed(3)},${(((1 - at.y) / 2) * bleed - (bleed - 1) / 2).toFixed(3)}`
    if (q.get('box')) host.dataset.box = '1'
  }
} else if (q.get('still')) {
  const host = document.createElement('span')
  host.className = 'crest'
  host.id = 'still'
  host.style.fontSize = `${q.get('size') ?? 325}px`
  stage.style.padding = '200px'
  stage.appendChild(host)
  // ?still=sit draws the sitting knight (public/knight/knight-sit.webp)
  mountKnight(host, { still: true, pose: q.get('still') === 'sit' ? { sit: 1, turn: 0.3 } : undefined })
} else {
  for (const size of [66, 136, 320]) {
    const b = document.createElement('button')
    b.style.cssText = 'all:unset;cursor:pointer;line-height:0'
    const host = document.createElement('span')
    host.className = 'crest'
    host.style.fontSize = `${size}px`
    if (q.get('box')) host.dataset.box = '1'
    b.appendChild(host)
    stage.appendChild(b)
    mountKnight(host)
    b.addEventListener('click', () => host.dispatchEvent(new CustomEvent('dlx:brace')))
  }
}
