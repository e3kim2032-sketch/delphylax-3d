import * as THREE from 'three'

/**
 * THE KNIGHT, in 3D. The project's character, built here from plain shapes: nothing is
 * loaded, and nothing is copied from anyone else's character.
 *
 * It is small and round on purpose (Eddie, Dec 4, 2026: "3d too and like kinda cute"):
 * a helm about half its height, a short body in a plate tunic, stubby boots, mitten
 * gauntlets. What makes it this project's knight is unchanged from the drawn one:
 *   - the plume is a dolphin's dorsal fin, in the site's coral;
 *   - the shield is coral with a pale rim, and carries the same fin;
 *   - a coral cape, with a collar like a scarf;
 *   - the helm is closed. Behind the visor's opening it is dark, and two warm lights look
 *     out. They are lights, not a face: the knight stands for no one on the team.
 *
 * The eyes are drawn by the helm's own material (a few lines added to three's shader), so
 * they can blink, look where the pointer is, smile when the knight is pointed at, and
 * narrow when it braces.
 *
 * `pose()` sets everything that moves from a handful of numbers; `live.ts` works those
 * numbers out each frame. Units: the knight stands on y = 0 and is about 2.2 tall.
 */

const STEEL = '#cdd8e1'
const STEEL_DARK = '#74879a'
const CORAL = '#e55a42'
const CORAL_DEEP = '#b9402d'
const CREAM = '#f6f0e4'

export interface Pose {
  /** seconds, for everything that moves on its own */
  t: number
  /** where the head looks: -1 (left) to 1 (right), -1 (down) to 1 (up) */
  lookX: number
  lookY: number
  /** 0 open, 1 shut */
  blink: number
  /** 0 to 1: pointed at */
  happy: number
  /** 0 to 1: braced for the blow */
  grit: number
  /** how far the shield is thrust out (0 at rest, 1 out, below 0 driven back) */
  thrust: number
  /** the eyes' light: 1 is normal */
  glow: number
  /** squash on the blow: 0 none */
  squash: number
  /** how far it is turned to its left (the page's right), in radians: the crest stands at 0.34 */
  turn: number
  /** 0 to 1: the free hand up, waving */
  wave: number
  /** 0 to 1: sitting, legs out in front and swinging */
  sit: number
  /** 0 to 1: walking; `step` is where it is in its stride, in radians */
  walk: number
  step: number
  /** how high off the ground it is, in its own units */
  hop: number
  /** leaning forward, in radians (to look over an edge) */
  lean: number
}

export const REST: Pose = { t: 0, lookX: 0, lookY: 0, blink: 0, happy: 0, grit: 0, thrust: 0, glow: 1, squash: 0, turn: 0.34, wave: 0, sit: 0, walk: 0, step: 0, hop: 0, lean: 0 }

/** a dolphin's dorsal fin, in the x-y plane: x runs forward, y up, the base on y = 0 */
function finShape(k = 1): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(0.27 * k, 0)
  s.bezierCurveTo(0.2 * k, 0.24 * k, 0.03 * k, 0.42 * k, -0.24 * k, 0.45 * k)
  s.bezierCurveTo(-0.1 * k, 0.35 * k, -0.07 * k, 0.15 * k, -0.15 * k, 0)
  s.closePath()
  return s
}

/** a heater shield, its middle on the origin */
function shieldShape(w: number, h: number): THREE.Shape {
  const s = new THREE.Shape()
  s.moveTo(-w / 2, h * 0.42)
  s.quadraticCurveTo(0, h * 0.5, w / 2, h * 0.42)
  s.bezierCurveTo(w / 2, -h * 0.06, w * 0.3, -h * 0.36, 0, -h * 0.52)
  s.bezierCurveTo(-w * 0.3, -h * 0.36, -w / 2, -h * 0.06, -w / 2, h * 0.42)
  return s
}

/** curve a flat piece back at its edges, as a shield is curved around the arm */
function bend(geo: THREE.BufferGeometry, k: number) {
  const p = geo.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - k * p.getX(i) * p.getX(i))
  p.needsUpdate = true
  geo.computeVertexNormals()
}

/**
 * The light the steel reflects: a soft sky above, the dark of the water below, and two
 * bright panels for the highlights. Drawn once into a small environment map.
 */
export function makeEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene()
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader:
        'varying vec3 v; void main(){ float h = v.y * 0.5 + 0.5; vec3 low = vec3(0.05, 0.08, 0.12); vec3 mid = vec3(0.42, 0.52, 0.62); vec3 top = vec3(1.25, 1.3, 1.36); vec3 c = mix(low, mid, smoothstep(0.25, 0.55, h)); c = mix(c, top, smoothstep(0.55, 1.0, h)); gl_FragColor = vec4(c, 1.0); }',
    }),
  )
  scene.add(sky)
  const panel = (x: number, y: number, z: number, w: number, h: number, c: THREE.ColorRepresentation, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    scene.add(m)
  }
  panel(6, 7, 8, 7, 7, '#fff4e6', 5) // the key light, in front and above
  panel(-9, 3, 2, 4, 9, '#cfe4ff', 2.2) // a cool panel at the side
  panel(-4, 4, -9, 8, 5, '#7fb4ff', 2.4) // the blue of the water, behind
  panel(8, -3, 3, 5, 3, '#ff9a80', 0.9) // a little coral from below, as off the shield
  const pmrem = new THREE.PMREMGenerator(renderer)
  const tex = pmrem.fromScene(scene, 0.03).texture
  pmrem.dispose()
  scene.traverse((o) => {
    const m = o as THREE.Mesh
    if (m.isMesh) {
      m.geometry.dispose()
      ;(m.material as THREE.Material).dispose()
    }
  })
  return tex
}

export interface Knight {
  root: THREE.Group
  pose: (p: Pose) => void
  /** where the middle of the shield's face is, in the knight's space (for the menu's blow) */
  shieldAt: (out: THREE.Vector3) => THREE.Vector3
  dispose: () => void
}

/**
 * `lift`: how much of its own colour each surface gives off (0 for the crest, which has
 * its own lights; a little on the boat at night, so the knight does not sink into the dark).
 */
export function buildKnight(lift = 0): Knight {
  const made: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(x: T): T => {
    made.push(x)
    return x
  }
  const steel = keep(new THREE.MeshStandardMaterial({ color: STEEL, metalness: 0.82, roughness: 0.3, envMapIntensity: 1.15 }))
  const dark = keep(new THREE.MeshStandardMaterial({ color: STEEL_DARK, metalness: 0.8, roughness: 0.36, envMapIntensity: 1.05 }))
  const coral = keep(new THREE.MeshPhysicalMaterial({ color: CORAL, metalness: 0, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.3, envMapIntensity: 0.45 }))
  const cream = keep(new THREE.MeshPhysicalMaterial({ color: CREAM, metalness: 0, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.3, envMapIntensity: 0.5 }))
  const cloth = keep(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.82, side: THREE.DoubleSide, envMapIntensity: 0.5 }))

  if (lift > 0) {
    for (const m of [steel, dark, coral, cream]) {
      m.emissive.copy(m.color)
      m.emissiveIntensity = lift
    }
    cloth.emissive.set(CORAL_DEEP)
    cloth.emissiveIntensity = lift
  }

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, parent: THREE.Object3D, at?: [number, number, number]) => {
    const m = new THREE.Mesh(keep(geo), mat)
    if (at) m.position.set(...at)
    parent.add(m)
    return m
  }

  const root = new THREE.Group()
  /** everything turns and squashes about the feet */
  const all = new THREE.Group()
  root.add(all)

  /* ---------------- the body ---------------- */
  const body = new THREE.Group()
  all.add(body)
  // the plate tunic: turned on a lathe, wide at the hem, in at the waist
  const profile = [
    [0.0, 0.24],
    [0.3, 0.24],
    [0.415, 0.27],
    [0.44, 0.33],
    [0.41, 0.42],
    [0.365, 0.5],
    [0.375, 0.58],
    [0.36, 0.68],
    [0.3, 0.78],
    [0.2, 0.86],
    [0.0, 0.88],
  ].map(([r, y]) => new THREE.Vector2(r, y))
  mesh(new THREE.LatheGeometry(profile, 40), steel, body)
  // the hem's rolled edge, the belt and its coral buckle
  const hem = mesh(new THREE.TorusGeometry(0.438, 0.018, 10, 48), dark, body, [0, 0.315, 0])
  hem.rotation.x = Math.PI / 2
  const belt = mesh(new THREE.TorusGeometry(0.368, 0.04, 10, 48), dark, body, [0, 0.5, 0])
  belt.rotation.x = Math.PI / 2
  const buckle = mesh(new THREE.SphereGeometry(0.07, 20, 14), coral, body, [0, 0.5, 0.375])
  buckle.scale.set(1, 1, 0.55)

  // boots: a short leg and a round foot each, swinging from the hip
  const legs: THREE.Group[] = []
  for (const x of [-0.17, 0.17]) {
    const leg = new THREE.Group()
    leg.position.set(x, 0.3, 0)
    body.add(leg)
    mesh(new THREE.CapsuleGeometry(0.115, 0.1, 6, 16), dark, leg, [0, -0.1, 0])
    const foot = mesh(new THREE.SphereGeometry(0.15, 22, 16), dark, leg, [0, -0.195, 0.075])
    foot.scale.set(1, 0.7, 1.35)
    const toe = mesh(new THREE.SphereGeometry(0.09, 16, 12), steel, leg, [0, -0.185, 0.2])
    toe.scale.set(1.1, 0.8, 1)
    legs.push(leg)
  }

  // shoulders
  for (const x of [-0.41, 0.41]) {
    const p = mesh(new THREE.SphereGeometry(0.17, 24, 18), steel, body, [x, 0.71, 0])
    p.scale.set(1, 0.88, 1)
    const rim = mesh(new THREE.TorusGeometry(0.15, 0.022, 8, 28), dark, body, [x, 0.655, 0])
    rim.rotation.x = Math.PI / 2
  }
  // the free arm: a forearm and a mitten, hanging at the side
  const arm = new THREE.Group()
  arm.position.set(-0.43, 0.68, 0)
  body.add(arm)
  const fore = mesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 16), dark, arm, [-0.05, -0.17, 0.03])
  fore.rotation.z = -0.28
  mesh(new THREE.SphereGeometry(0.118, 22, 16), steel, arm, [-0.1, -0.33, 0.06])

  // the collar of the cape, like a scarf
  const collar = mesh(new THREE.TorusGeometry(0.27, 0.085, 12, 40), coral, body, [0, 0.845, -0.01])
  collar.rotation.x = Math.PI / 2
  collar.scale.set(1, 1, 0.8)

  /* ---------------- the cape ---------------- */
  const COLS = 14
  const ROWS = 12
  const capeGeo = keep(new THREE.BufferGeometry())
  const capePos = new Float32Array((COLS + 1) * (ROWS + 1) * 3)
  const capeCol = new Float32Array((COLS + 1) * (ROWS + 1) * 3)
  const index: number[] = []
  const top = new THREE.Color(CORAL)
  const low = new THREE.Color(CORAL_DEEP)
  const c = new THREE.Color()
  for (let j = 0; j <= ROWS; j++) {
    for (let i = 0; i <= COLS; i++) {
      c.copy(top).lerp(low, Math.pow(j / ROWS, 1.3) * 0.85)
      c.toArray(capeCol, (j * (COLS + 1) + i) * 3)
      if (i < COLS && j < ROWS) {
        const a = j * (COLS + 1) + i
        const b = a + COLS + 1
        index.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }
  capeGeo.setAttribute('position', new THREE.BufferAttribute(capePos, 3))
  capeGeo.setAttribute('color', new THREE.BufferAttribute(capeCol, 3))
  capeGeo.setIndex(index)
  const cape = new THREE.Mesh(capeGeo, cloth)
  cape.frustumCulled = false
  body.add(cape)
  /** the cape hangs from the shoulders round the back, widens to its hem, and moves as in a light wind */
  const hang = (t: number, push: number) => {
    for (let j = 0; j <= ROWS; j++) {
      const v = j / ROWS
      for (let i = 0; i <= COLS; i++) {
        const u = i / COLS - 0.5
        const angle = u * (2.5 + v * 0.5)
        const wind = Math.sin(t * 1.7 + v * 3.2 + u * 2.4) * 0.035 * v + Math.sin(t * 2.9 + u * 7) * 0.012 * v
        const r = 0.33 + v * 0.38 + v * v * 0.1 + wind + push * v * 0.22
        const k = (j * (COLS + 1) + i) * 3
        capePos[k] = Math.sin(angle) * r * (1 - push * v * 0.25) - v * v * (0.1 + push * 0.25) + wind * 0.6
        capePos[k + 1] = 0.84 - v * 0.78 + Math.sin(angle * 5 + 1) * 0.022 * v
        capePos[k + 2] = -Math.cos(angle) * r * 0.82 - 0.03 - push * v * 0.16
      }
    }
    capeGeo.attributes.position.needsUpdate = true
    capeGeo.computeVertexNormals()
  }

  /* ---------------- the shield, and the arm that holds it ---------------- */
  const shieldArm = new THREE.Group()
  shieldArm.position.set(0.41, 0.66, 0.02)
  body.add(shieldArm)
  const hold = mesh(new THREE.CapsuleGeometry(0.085, 0.16, 6, 16), dark, shieldArm, [0.03, -0.1, 0.16])
  hold.rotation.x = 1.05
  mesh(new THREE.SphereGeometry(0.115, 22, 16), steel, shieldArm, [0.05, -0.15, 0.3])

  const shield = new THREE.Group()
  shield.position.set(0.1, -0.12, 0.42)
  shield.rotation.set(-0.07, 0.32, 0.03)
  shieldArm.add(shield)
  const W = 0.8
  const H = 0.98
  const CURVE = 0.5
  const rimGeo = new THREE.ExtrudeGeometry(shieldShape(W, H), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.022, bevelSegments: 4, curveSegments: 28 })
  bend(rimGeo, CURVE)
  mesh(rimGeo, cream, shield)
  const fieldGeo = new THREE.ExtrudeGeometry(shieldShape(W * 0.8, H * 0.82), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.016, bevelSegments: 3, curveSegments: 28 })
  fieldGeo.translate(0, 0.005, 0.066)
  bend(fieldGeo, CURVE)
  mesh(fieldGeo, coral, shield)
  const chargeGeo = new THREE.ExtrudeGeometry(finShape(0.72), { depth: 0.016, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 20 })
  chargeGeo.translate(0.0, -0.13, 0.1)
  bend(chargeGeo, CURVE)
  mesh(chargeGeo, cream, shield)
  for (const [x, y] of [
    [-0.33, 0.36],
    [0.33, 0.36],
    [0, -0.455],
  ]) {
    mesh(new THREE.SphereGeometry(0.022, 10, 8), dark, shield, [x, y, 0.078 - CURVE * x * x])
  }

  /* ---------------- the head ---------------- */
  const head = new THREE.Group()
  head.position.set(0, 0.86, 0)
  all.add(head)
  const R = 0.58
  const HELM_Y = 0.5
  const eyes = {
    uLook: { value: new THREE.Vector2() },
    uBlink: { value: 0 },
    uHappy: { value: 0 },
    uGrit: { value: 0 },
    uGlow: { value: 1 },
  }
  const helmMat = keep(new THREE.MeshStandardMaterial({ color: STEEL, metalness: 0.82, roughness: 0.27, envMapIntensity: 1.2 }))
  if (lift > 0) {
    helmMat.emissive.set(STEEL)
    helmMat.emissiveIntensity = lift
  }
  helmMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, eyes)
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHelm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHelm = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vHelm;
uniform vec2 uLook;
uniform float uBlink;
uniform float uHappy;
uniform float uGrit;
uniform float uGlow;
float helmBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float helmEye(vec2 p, vec2 c, vec2 r, float side) {
  vec2 q = (p - c) / r;
  float open = smoothstep(1.0, 0.78, length(q));
  // pointed at: the eye closes into a smiling arc
  vec2 h = (p - c - vec2(0.0, -r.y * 0.62)) / (r * vec2(1.12, 1.0));
  float arc = open * smoothstep(0.82, 1.02, length(h));
  // braced: the top of the eye is cut on a slant, lower towards the middle
  float brow = smoothstep(0.04, -0.04, q.y - (0.34 + 0.4 * side * q.x));
  open = mix(open, open * brow, uGrit);
  return mix(open, arc, uHappy);
}`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
{
  vec3 hd = normalize(vHelm);
  vec2 hp = vec2(atan(hd.x, hd.z), asin(clamp(hd.y, -1.0, 1.0)));
  // the visor's opening: a wide rounded window across the front
  float sd = helmBox(hp - vec2(0.0, -0.03), vec2(0.74, 0.27), 0.25);
  float slot = smoothstep(0.012, -0.012, sd);
  // its rolled lip: a dark line where the plate turns in, then a bright edge
  float lip = smoothstep(0.075, 0.03, sd) * (1.0 - slot);
  diffuseColor.rgb *= 1.0 - 0.42 * lip * smoothstep(0.0, 0.03, sd) - 0.1 * lip;
  roughnessFactor = mix(roughnessFactor, 0.5, lip * 0.6);
  // a soft blush of coral on each cheek, under the opening
  float blush = smoothstep(0.17, 0.02, length((hp - vec2(sign(hp.x) * 0.6, -0.47)) / vec2(1.3, 1.0))) * (1.0 - slot);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.42, 0.34), blush * 0.5);
  metalnessFactor = mix(metalnessFactor, 0.35, blush);
  // inside: dark, a little warm from the lights
  vec3 inside = mix(vec3(0.022, 0.03, 0.045), vec3(0.075, 0.045, 0.045), smoothstep(-0.3, 0.2, -hp.y));
  diffuseColor.rgb = mix(diffuseColor.rgb, inside, slot);
  roughnessFactor = mix(roughnessFactor, 0.95, slot);
  metalnessFactor = mix(metalnessFactor, 0.0, slot);
  // the two lights
  vec2 er = vec2(0.105, 0.165 * (1.0 - 0.93 * uBlink));
  vec2 ec = vec2(0.3, -0.035) ;
  vec2 look = uLook * vec2(0.11, 0.055);
  float eL = helmEye(hp, vec2(-ec.x, ec.y) + look, er, -1.0);
  float eR = helmEye(hp, vec2(ec.x, ec.y) + look, er, 1.0);
  float eye = max(eL, eR) * slot;
  float halo = (exp(-dot((hp - vec2(-ec.x, ec.y) - look) / 0.2, (hp - vec2(-ec.x, ec.y) - look) / 0.2)) + exp(-dot((hp - vec2(ec.x, ec.y) - look) / 0.2, (hp - vec2(ec.x, ec.y) - look) / 0.2))) * slot * (1.0 - 0.8 * uBlink);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.0), eye);
  totalEmissiveRadiance += (vec3(1.0, 0.86, 0.66) * eye * 1.55 + vec3(1.0, 0.42, 0.26) * halo * 0.16) * uGlow;
}`,
      )
  }
  const helm = mesh(new THREE.SphereGeometry(R, 64, 48), helmMat, head, [0, HELM_Y, 0.02])
  helm.scale.set(1, 0.95, 0.98)
  // the ridge over the top of the helm, from the brow to the nape
  const ridgeGeo = new THREE.TorusGeometry(R * 0.985, 0.028, 10, 40, 2.5)
  ridgeGeo.rotateZ(-0.25) // from just under the nape...
  ridgeGeo.rotateY(Math.PI / 2) // ...over the top, to the brow above the opening
  const ridge = mesh(ridgeGeo, dark, head, [0, HELM_Y, 0.02])
  ridge.scale.set(1, 0.95, 0.98)
  // the rivet the visor turns on, at each side
  for (const s of [-1, 1]) {
    const riv = mesh(new THREE.SphereGeometry(0.05, 14, 10), cream, head, [s * R * 0.985, HELM_Y - 0.03, 0.04])
    riv.scale.set(0.5, 1, 1)
  }
  // the plume: a dolphin's dorsal fin
  const plume = new THREE.Group()
  plume.position.set(0, HELM_Y + R * 0.95 - 0.045, -0.02)
  head.add(plume)
  const finGeo = new THREE.ExtrudeGeometry(finShape(1.18), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 24 })
  finGeo.translate(0, 0, -0.04)
  finGeo.rotateY(-Math.PI / 2)
  mesh(finGeo, coral, plume)
  const mount = mesh(new THREE.SphereGeometry(0.1, 18, 12), dark, plume, [0, 0.0, 0.03])
  mount.scale.set(0.8, 0.42, 3)
  // a dorsal fin runs front to back; it is set a little across the helm so its shape shows from the front
  plume.rotation.y = 0.78

  /* ---------------- how it stands and moves ---------------- */
  hang(0, 0)

  const pose = (p: Pose) => {
    const breath = Math.sin(p.t * 1.9)
    // the blow: turn into it, lean, and squash
    const stride = Math.sin(p.step) * p.walk
    all.rotation.y = p.turn + p.grit * 0.16 + p.lookX * 0.1
    all.rotation.z = -p.thrust * 0.07 + stride * 0.05
    all.rotation.x = p.lean
    all.position.y = p.hop + Math.abs(Math.cos(p.step)) * 0.04 * p.walk - p.sit * 0.2
    // the legs: a stride when it walks; out in front, swinging, when it sits
    legs[0].rotation.x = stride * 0.6 - p.sit * (1.38 + Math.sin(p.t * 3.1) * 0.2) - p.hop * 0.5
    legs[1].rotation.x = -stride * 0.6 - p.sit * (1.38 + Math.sin(p.t * 3.1 + 2.2) * 0.2) + p.hop * 0.4
    all.scale.set(1 + p.squash * 0.07, 1 - p.squash * 0.09, 1 + p.squash * 0.07)
    body.scale.y = 1 + breath * 0.012
    head.position.y = 0.86 + breath * 0.012 - p.grit * 0.035
    head.rotation.y = p.lookX * 0.5 - p.grit * 0.12
    head.rotation.x = -p.lookY * 0.26 + p.grit * 0.1
    head.rotation.z = Math.sin(p.t * 0.8) * 0.018 - p.lookX * 0.05 + p.happy * 0.09
    plume.rotation.z = Math.sin(p.t * 1.5) * 0.04 + p.thrust * 0.1
    arm.rotation.x = Math.sin(p.t * 1.9 + 0.6) * 0.05 - p.grit * 0.5 + p.happy * -0.3 + stride * 0.55
    arm.rotation.z = -p.happy * 0.5 * (1 - p.wave) - p.grit * 0.25 - p.wave * (1.85 + Math.sin(p.t * 10) * 0.38) - p.hop * 0.8
    // the shield: out to meet the water, or driven back by it
    shieldArm.position.set(0.41 + p.thrust * 0.12, 0.66 + breath * 0.006 + p.thrust * 0.05, 0.02 + p.thrust * 0.2)
    shieldArm.rotation.y = p.thrust * 0.1
    shieldArm.rotation.x = -Math.max(p.thrust, 0) * 0.12
    hang(p.t, Math.max(-p.thrust, 0) * 0.6 + p.grit * 0.25)
    eyes.uLook.value.set(p.lookX, p.lookY)
    eyes.uBlink.value = p.blink
    eyes.uHappy.value = p.happy
    eyes.uGrit.value = p.grit
    eyes.uGlow.value = p.glow
  }
  pose(REST)

  return {
    root,
    pose,
    shieldAt: (out) => shield.localToWorld(out.set(0, -0.04, 0.09)),
    dispose: () => made.forEach((m) => m.dispose()),
  }
}

/** the view the crest is drawn from, and the frame it fills (see Crest.tsx: the picture is wider than the crest's box) */
export const VIEW = {
  fov: 22,
  /** the box the knight itself fills, in its own units: x from -0.82 to 0.9, y from -0.02 to 2.3 */
  boxW: 1.72,
  boxH: 2.36,
  /** the picture is this much bigger than that box, so a thrust shield and a flying cape are never cut off */
  bleed: 1.6,
  centre: new THREE.Vector3(0.04, 1.13, 0),
}

/** place a camera so the knight's box fills 1 / bleed of the picture's height */
export function frameCamera(camera: THREE.PerspectiveCamera) {
  camera.fov = VIEW.fov
  const tall = VIEW.boxH * VIEW.bleed
  const dist = tall / 2 / Math.tan((VIEW.fov * Math.PI) / 360)
  camera.position.set(VIEW.centre.x + dist * 0.06, VIEW.centre.y + dist * 0.075, dist)
  camera.lookAt(VIEW.centre)
  camera.near = 0.5
  camera.far = dist * 3
  camera.updateProjectionMatrix()
}

/** the lights: a warm key from the front, the sky's fill, and a cool rim from behind */
export function addLights(scene: THREE.Scene) {
  const key = new THREE.DirectionalLight('#fff3e2', 1.9)
  key.position.set(2.2, 3.4, 4)
  scene.add(key)
  const rim = new THREE.DirectionalLight('#8cc0ff', 2.2)
  rim.position.set(-3, 2.2, -3.5)
  scene.add(rim)
  const fill = new THREE.HemisphereLight('#cfe1f5', '#16202a', 0.75)
  scene.add(fill)
}
