import * as THREE from 'three'
import { REST, buildKnight, type Knight, type Pose } from './model'

/**
 * THE KNIGHT AT PLAY. On the pages with the 3D boat the knight is on board: it lives on
 * the cabin's roof, beside the fin, and what it does there follows the page.
 *
 *   patrol    walks its round of the roof (along one side, across behind the fin, along
 *             the other), stopping to wave, hop or look about
 *   peer      stands at the roof's edge and leans out to look down into the water
 *   ride      sits on the roof's edge with its legs swinging (it stays aboard when the
 *             boat is taken apart: the roof lifts and it rides it up)
 *   watch     stands at the edge over the Pod; `cheer` makes it wave and hop
 *   lookout   stands at the bow end, facing ahead, and hops at each sonar ping
 *   rest      sits, looking at the reader
 *
 * It is a toy on the model, not a part of the robot: it claims nothing about the boat.
 * Coordinates are the boat's own, in millimetres: x across (starboard is +), z along (the
 * bow is -). `makeActor` returns the knight's root, to be added to the boat's group.
 */
export type Act = 'patrol' | 'peer' | 'ride' | 'watch' | 'lookout' | 'rest'

export interface Cue {
  act: Act
  /** 0 to 1: how far the boat is taken apart (the cabin's roof lifts by `lift` scene units when 1) */
  exploded: number
  /** a number that changes each time the sonar pings */
  ping: number
  /** wave and hop (the Pod has just gone into the water) */
  cheer: boolean
  /** where the camera is, in the world */
  camera: THREE.Vector3
  /** nothing moves: one frame, at rest */
  still?: boolean
}

/** how tall the knight is on the boat, in millimetres (the boat is 940 long) */
const TALL = 150
/** the top of the cabin's roof above the boat's origin, in millimetres */
const ROOF = 208
/**
 * Its places on the roof, for the starboard side (x is mirrored for port): the edge where
 * it sits and stands, the bow end, and the stops of its patrol. The fin stands along the
 * middle of the roof, so the knight keeps to the side the reader is looking from, and
 * walks round behind the fin (`REAR`) when the camera goes round to the other side.
 */
const EDGE: [number, number] = [66, 26]
const BOW: [number, number] = [50, -48]
const ROUND: [number, number][] = [
  [50, -48],
  [62, 30],
  [50, 104],
]
const REAR = 110
/** millimetres a second, on its short legs */
const SPEED = 62

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt))
/** the short way round from one angle to another */
const turnTo = (from: number, to: number, rate: number, dt: number) => {
  const d = Math.atan2(Math.sin(to - from), Math.cos(to - from))
  return from + d * (1 - Math.exp(-rate * dt))
}

export interface Actor {
  root: THREE.Group
  knight: Knight
  update: (dt: number, cue: Cue) => void
  dispose: () => void
}

/**
 * `mmToUnits` is the boat's scale (scene units per millimetre); `lift` is how far the
 * cabin's roof travels when the boat is taken apart, in scene units.
 */
export function makeActor(mmToUnits: number, lift: number): Actor {
  const knight = buildKnight(0.2)
  const root = knight.root
  const scale = (TALL * mmToUnits) / 2.28
  root.scale.setScalar(scale)
  root.traverse((o) => {
    o.castShadow = true
  })

  const pose: Pose = { ...REST, turn: 0, t: Math.random() * 10 }
  const at = { x: EDGE[0], z: EDGE[1], yaw: Math.PI / 2 }
  let leg = 0 // which stop of the round it is walking to
  let dir = 1
  let dwell = 2.5 // seconds left at this stop
  let doing: 'wave' | 'hop' | 'look' = 'wave'
  let hopFrom = -1
  let hops = 0
  let clock = 0
  let lastPing = Number.NaN
  let cheered = false
  let nextBlink = 2
  let blinkFrom = -1
  let wasApart = false
  let side = 1 // 1: the reader is on the starboard side; -1: port
  const local = new THREE.Vector3()

  const hop = (n = 1) => {
    if (hopFrom < 0) hopFrom = clock
    hops = Math.max(hops, n)
  }

  const update = (dt: number, cue: Cue) => {
    if (cue.still) {
      root.position.set(EDGE[0] * mmToUnits, ROOF * mmToUnits, EDGE[1] * mmToUnits)
      root.rotation.y = Math.PI / 2
      knight.pose({ ...REST, turn: 0, sit: 1, lookX: 0.2 })
      return
    }
    clock += dt
    pose.t += dt

    // which side of the fin the reader is on (with a little slack, so it does not dither)
    const boat = root.parent
    if (boat) {
      boat.worldToLocal(local.copy(cue.camera))
      if (local.x * side < -40 * mmToUnits) side = -side
    }

    // where it should be, which way it should face there, and how it should stand
    let goal: [number, number] = EDGE
    let face = (side * Math.PI) / 2
    let sit = 0
    let lean = 0
    let wave = 0
    let gaze = 1 // 1: it looks at the reader
    let lookDown = 0
    const apart = cue.exploded > 0.04
    const act: Act = apart ? 'ride' : cue.act
    if (apart && !wasApart) hop(1) // the roof is going up: a start
    wasApart = apart

    if (act === 'patrol') {
      goal = ROUND[leg]
      const there = Math.hypot(goal[0] * side - at.x, goal[1] - at.z) < 1.5
      if (there) {
        dwell -= dt
        // at a stop it turns to the reader and does one small thing
        if (doing === 'wave') wave = 1
        if (doing === 'hop' && dwell > 0.6) hop(2)
        if (dwell <= 0) {
          if (leg + dir < 0 || leg + dir >= ROUND.length) dir = -dir
          leg += dir
          dwell = 2.2 + Math.random() * 2.2
          doing = (['wave', 'hop', 'look', 'look'] as const)[Math.floor(Math.random() * 4)]
        }
        face = Number.NaN // towards the reader: worked out below
      } else gaze = 0.35
    } else if (act === 'peer') {
      lean = 0.42
      lookDown = 1
      gaze = 0.15
    } else if (act === 'ride' || act === 'rest') {
      sit = 1
    } else if (act === 'watch') {
      lookDown = cue.cheer ? 0 : 0.7
      gaze = cue.cheer ? 1 : 0.2
      if (cue.cheer) {
        wave = 1
        if (!cheered) hop(3)
      }
      cheered = cue.cheer
    } else if (act === 'lookout') {
      goal = BOW
      face = Math.PI
      gaze = 0.1
    }
    if (act !== 'watch') cheered = false
    if (cue.ping !== lastPing) {
      if (!Number.isNaN(lastPing) && act === 'lookout') hop(1)
      lastPing = cue.ping
    }

    // its places are mirrored to the reader's side; from the other side the way there is round behind the fin
    goal = [goal[0] * side, goal[1]]
    let via = goal
    if (at.x * side < -8) via = at.z < REAR - 2 ? [Math.sign(at.x) * 50, REAR] : [side * 50, REAR]
    else if (Math.abs(at.x) < 40 && at.z > 96) via = [side * 50, REAR]

    // walk there
    const dx = via[0] - at.x
    const dz = via[1] - at.z
    const far = Math.max(Math.hypot(dx, dz), Math.hypot(goal[0] - at.x, goal[1] - at.z))
    const walking = far > 1.5 && pose.sit < 0.3
    if (walking) {
      const leg2 = Math.hypot(dx, dz) || 1
      const step = Math.min(leg2, SPEED * dt)
      at.x += (dx / leg2) * step
      at.z += (dz / leg2) * step
      at.yaw = turnTo(at.yaw, Math.atan2(dx, dz), 9, dt)
      pose.step += (step / (TALL * 0.2)) * Math.PI
    }
    pose.walk = damp(pose.walk, walking ? 1 : 0, 10, dt)

    // the reader, as the knight sees them
    root.position.set(at.x * mmToUnits, ROOF * mmToUnits + cue.exploded * lift, at.z * mmToUnits)
    root.rotation.y = at.yaw
    root.updateMatrixWorld()
    root.worldToLocal(local.copy(cue.camera))
    if (!walking) {
      // standing: turn to face the goal's side, or the reader
      const want = Number.isNaN(face) ? at.yaw + Math.atan2(local.x, local.z) : face
      at.yaw = turnTo(at.yaw, want, 5, dt)
    }
    const seeX = clamp(Math.atan2(local.x, local.z) / 0.9, -1, 1)
    const seeY = clamp(Math.atan2(local.y - 1.4, Math.hypot(local.x, local.z)) / 0.6, -1, 1)
    const drift = Math.sin(pose.t * 0.6) * 0.5
    const wantX = (far > 1.5 ? 0 : seeX * gaze) + (act === 'patrol' && doing === 'look' && far <= 1.5 ? drift : 0) * (1 - gaze * 0.5)
    pose.lookX = damp(pose.lookX, wantX, 5, dt)
    pose.lookY = damp(pose.lookY, seeY * gaze - lookDown * 0.9, 5, dt)

    pose.sit = damp(pose.sit, far > 1.5 ? 0 : sit, 6, dt)
    pose.lean = damp(pose.lean, far > 1.5 ? 0 : lean, 5, dt)
    pose.wave = damp(pose.wave, far > 1.5 ? 0 : wave, 8, dt)
    pose.happy = damp(pose.happy, wave || hopFrom >= 0 ? 1 : 0, 8, dt)

    // a hop: up and down in a little under half a second, with a squash as it lands
    if (hopFrom >= 0) {
      const u = (clock - hopFrom) / 0.44
      if (u >= 1) {
        hops -= 1
        hopFrom = hops > 0 ? clock + 0.06 : -1
        pose.hop = 0
        pose.squash = 0.5
      } else if (u > 0) pose.hop = Math.sin(u * Math.PI) * 0.42
    }
    pose.squash = damp(pose.squash, 0, 12, dt)

    // blinking
    if (blinkFrom < 0 && clock > nextBlink) blinkFrom = clock
    pose.blink = 0
    if (blinkFrom >= 0) {
      const b = (clock - blinkFrom) / 0.15
      if (b >= 1) {
        blinkFrom = -1
        nextBlink = clock + 2.2 + Math.random() * 3.4
      } else pose.blink = Math.sin(b * Math.PI)
    }
    pose.glow = 1 + Math.sin(pose.t * 1.7) * 0.08
    knight.pose(pose)
  }

  return { root, knight, update, dispose: () => knight.dispose() }
}
