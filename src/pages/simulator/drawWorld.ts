import { INTEGRITY_LABEL, SAMPLE_DT, moveShape, type Assumptions, type EnvironmentSpec, type HeatState, type InitialConditions, type MissionSpec, type Obstacle, type RunResult, type Sample, type Shape, type WorldSpec } from '../../sim'

/**
 * Draws the top-down view of one moment of a run on a 2D canvas. Pure drawing: it reads
 * the recorded trace and changes nothing. World y points north (up the screen).
 */

export interface Scene {
  world: WorldSpec
  env: EnvironmentSpec
  mission: MissionSpec
  initial: InitialConditions
  run: RunResult | null
  t: number
  a: Assumptions
  follow: boolean
}

const C = {
  outside: '#08111a',
  water: '#0c1c29',
  grid: 'rgba(120, 190, 215, 0.055)',
  grid5: 'rgba(120, 190, 215, 0.12)',
  axis: '#5f707d',
  text: '#c9d4dc',
  dim: '#7d8b97',
  cyan: '#4cc9e0',
  pass: '#3fbf7f',
  warn: '#e9a83a',
  fail: '#e5534b',
  heat: 'rgba(232, 101, 79, 0.07)',
  heatEdge: 'rgba(232, 101, 79, 0.32)',
  hull: '#e4ebf0',
  pod: '#ff8a5c',
  sonar: 'rgba(167, 139, 250, 0.9)',
  sonarFill: 'rgba(167, 139, 250, 0.08)',
}

const MONO = '"Atkinson Hyperlegible Mono", ui-monospace, monospace'
const SANS = '"Atkinson Hyperlegible Next", system-ui, sans-serif'

interface View {
  s: number
  ox: number
  oy: number
  H: number
}

const px = (v: View, x: number) => v.ox + x * v.s
const py = (v: View, y: number) => v.oy + (v.H - y) * v.s
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

export interface Pose {
  x: number
  y: number
  psi: number
}

/** index of the recorded sample at or just before t, always a valid index */
export function sampleIndex(run: RunResult, t: number): number {
  const k = Number.isFinite(t) ? Math.floor(t / SAMPLE_DT + 1e-6) : 0
  return Math.max(0, Math.min(run.samples.length - 1, k))
}

/** boat pose at time t, smoothly between the 4 Hz samples */
export function poseAt(run: RunResult, t: number): Pose {
  const n = run.samples.length
  const k = Number.isFinite(t) ? Math.max(0, t / SAMPLE_DT) : 0
  const i = Math.min(n - 1, Math.floor(k))
  const s0 = run.samples[i]
  const s1 = run.samples[Math.min(n - 1, i + 1)]
  const f = Math.min(1, Math.max(0, k - i))
  return { x: s0.x + (s1.x - s0.x) * f, y: s0.y + (s1.y - s0.y) * f, psi: s0.psi + wrap(s1.psi - s0.psi) * f }
}

export function drawWorld(ctx: CanvasRenderingContext2D, W: number, Hpx: number, sc: Scene): void {
  const { world, a } = sc
  const sample: Sample | null = sc.run ? (sc.run.samples[sampleIndex(sc.run, sc.t)] ?? null) : null
  const pose: Pose = sc.run ? poseAt(sc.run, sc.t) : { x: sc.initial.x, y: sc.initial.y, psi: (sc.initial.headingDeg * Math.PI) / 180 }

  // view: whole street, or a closer look that follows the boat
  const fit = Math.min(W / world.width, Hpx / world.height)
  const s = sc.follow ? fit * 2.6 : fit
  let ox = (W - world.width * s) / 2
  let oy = (Hpx - world.height * s) / 2
  if (sc.follow) {
    ox = Math.min(0, Math.max(W - world.width * s, W / 2 - pose.x * s))
    oy = Math.min(0, Math.max(Hpx - world.height * s, Hpx / 2 - (world.height - pose.y) * s))
  }
  const v: View = { s, ox, oy, H: world.height }

  ctx.fillStyle = C.outside
  ctx.fillRect(0, 0, W, Hpx)
  ctx.fillStyle = C.water
  ctx.fillRect(px(v, 0), py(v, world.height), world.width * s, world.height * s)

  drawGrid(ctx, v, world)
  drawCurrent(ctx, v, world, sc.env, sample?.currentSpeed ?? sc.env.currentSpeed, sc.t)

  if (world.searchArea) {
    const r = world.searchArea
    ctx.save()
    ctx.setLineDash([6, 5])
    ctx.strokeStyle = 'rgba(76, 201, 224, 0.4)'
    ctx.lineWidth = 1
    ctx.strokeRect(px(v, r.x), py(v, r.y + r.h), r.w * s, r.h * s)
    ctx.restore()
    label(ctx, 'Search area', px(v, r.x) + 4, py(v, r.y + r.h) + 13, 'rgba(76, 201, 224, 0.75)', 11)
  }

  drawPlan(ctx, v, sc)

  for (const h of world.submerged) {
    ctx.save()
    ctx.setLineDash([3, 3])
    ctx.strokeStyle = 'rgba(229, 83, 75, 0.75)'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    ctx.arc(px(v, h.x), py(v, h.y), Math.max(5, h.r * s), 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
    label(ctx, `${h.id} ${h.label.toLowerCase()} (under water)`, px(v, h.x) + Math.max(7, h.r * s) + 3, py(v, h.y) + 4, 'rgba(229, 83, 75, 0.85)', 10)
  }

  world.obstacles.forEach((o, i) => {
    const shape = sample ? moveShape(o.shape, sample.obsPos[2 * i], sample.obsPos[2 * i + 1]) : o.shape
    drawObstacle(ctx, v, o, shape)
  })

  // heat camera field of view
  const bow = { x: pose.x + Math.cos(pose.psi) * a.hullLength * 0.47, y: pose.y + Math.sin(pose.psi) * a.hullLength * 0.47 }
  const half = (a.fovDeg * Math.PI) / 360
  const reach = 12 * s
  ctx.beginPath()
  ctx.moveTo(px(v, bow.x), py(v, bow.y))
  ctx.arc(px(v, bow.x), py(v, bow.y), reach, -pose.psi - half, -pose.psi + half)
  ctx.closePath()
  ctx.fillStyle = C.heat
  ctx.fill()
  ctx.strokeStyle = C.heatEdge
  ctx.lineWidth = 1
  ctx.stroke()

  if (sample) drawSonar(ctx, v, sample, pose, { x: pose.x + Math.cos(pose.psi) * a.hullLength * 0.5, y: pose.y + Math.sin(pose.psi) * a.hullLength * 0.5 }, a)
  if (sample) drawLidar(ctx, v, sample, pose, bow, a)
  if (sc.run) drawTrail(ctx, v, sc.run, sc.t, pose)

  // heat sources, coloured by what the detector thinks of them
  world.heat.forEach((h, i) => {
    const x = sample ? sample.heatPos[2 * i] : h.x
    const y = sample ? sample.heatPos[2 * i + 1] : h.y
    const st: HeatState = sample ? sample.heatStates[i] : 'none'
    drawHeat(ctx, v, h.kind, h.id, x, y, st, h.visible)
  })

  // launch point and the phone
  const L = world.launch
  ctx.strokeStyle = C.dim
  ctx.lineWidth = 1
  ctx.strokeRect(px(v, L.x) - 5, py(v, L.y) - 5, 10, 10)
  label(ctx, 'Launch', px(v, L.x) - 16, py(v, L.y) + 18, C.dim, 10)
  const O = world.operator
  ctx.strokeStyle = 'rgba(76, 201, 224, 0.25)'
  for (const r of [9, 15, 21]) {
    ctx.beginPath()
    ctx.arc(px(v, O.x), py(v, O.y), r, -0.6, 0.6)
    ctx.stroke()
  }
  ctx.fillStyle = C.text
  ctx.fillRect(px(v, O.x) - 3, py(v, O.y) - 5, 6, 10)
  label(ctx, 'Phone', px(v, O.x) - 14, py(v, O.y) - 10, C.dim, 10)

  if (sample?.pod) {
    ctx.fillStyle = C.pod
    ctx.beginPath()
    ctx.arc(px(v, sample.pod.x), py(v, sample.pod.y), Math.max(3.5, 0.15 * s), 0, Math.PI * 2)
    ctx.fill()
    label(ctx, 'Pod (simulated)', px(v, sample.pod.x) + 7, py(v, sample.pod.y) + 14, C.pod, 10)
  }

  drawBoat(ctx, v, pose, sample, a)
  drawOverlay(ctx, W, Hpx, v, sc, sample)
}

function label(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, size = 11, font = SANS) {
  ctx.font = `${size}px ${font}`
  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

function drawGrid(ctx: CanvasRenderingContext2D, v: View, world: WorldSpec) {
  const x0 = px(v, 0)
  const x1 = px(v, world.width)
  const y0 = py(v, world.height)
  const y1 = py(v, 0)
  ctx.lineWidth = 1
  for (let m = 0; m <= world.width; m++) {
    if (m % 5 && v.s < 9) continue
    ctx.strokeStyle = m % 5 ? C.grid : C.grid5
    ctx.beginPath()
    ctx.moveTo(Math.round(px(v, m)) + 0.5, y0)
    ctx.lineTo(Math.round(px(v, m)) + 0.5, y1)
    ctx.stroke()
  }
  for (let m = 0; m <= world.height; m++) {
    if (m % 5 && v.s < 9) continue
    ctx.strokeStyle = m % 5 ? C.grid : C.grid5
    ctx.beginPath()
    ctx.moveTo(x0, Math.round(py(v, m)) + 0.5)
    ctx.lineTo(x1, Math.round(py(v, m)) + 0.5)
    ctx.stroke()
  }
  ctx.font = `9px ${MONO}`
  ctx.fillStyle = C.axis
  for (let m = 5; m < world.width; m += 5) ctx.fillText(String(m), px(v, m) + 2, py(v, 0) - 3)
  for (let m = 5; m < world.height; m += 5) ctx.fillText(String(m), px(v, 0) + 2, py(v, m) - 3)
}

/** short streaks drifting with the water; their speed and spacing follow the current */
function drawCurrent(ctx: CanvasRenderingContext2D, v: View, world: WorldSpec, env: EnvironmentSpec, speed: number, t: number) {
  if (speed < 0.01) return
  const dir = (env.currentDirDeg * Math.PI) / 180
  const ux = Math.cos(dir)
  const uy = Math.sin(dir)
  const gap = 3
  const len = 0.4 + speed * 2.4
  const phase = (t * speed * 1.6) % gap
  ctx.strokeStyle = `rgba(150, 205, 225, ${0.08 + Math.min(0.12, speed * 0.25)})`
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let gx = -gap; gx < world.width + gap; gx += gap) {
    for (let gy = -gap; gy < world.height + gap; gy += gap) {
      const jitter = ((gx * 7 + gy * 13) % 5) * 0.3
      let x = gx + ux * (phase + jitter)
      let y = gy + uy * (phase + jitter)
      x = ((x % (world.width + gap)) + world.width + gap) % (world.width + gap)
      y = ((y % (world.height + gap)) + world.height + gap) % (world.height + gap)
      if (x > world.width || y > world.height) continue
      ctx.moveTo(px(v, x), py(v, y))
      ctx.lineTo(px(v, x + ux * len), py(v, y + uy * len))
    }
  }
  ctx.stroke()
}

function drawPlan(ctx: CanvasRenderingContext2D, v: View, sc: Scene) {
  const pts = [{ x: sc.initial.x, y: sc.initial.y }, ...sc.mission.waypoints]
  if (sc.mission.kind === 'open-loop' && sc.mission.waypoints.length === 0) return
  ctx.save()
  ctx.setLineDash([4, 4])
  ctx.strokeStyle = 'rgba(228, 235, 240, 0.32)'
  ctx.lineWidth = 1
  ctx.beginPath()
  pts.forEach((p, i) => (i ? ctx.lineTo(px(v, p.x), py(v, p.y)) : ctx.moveTo(px(v, p.x), py(v, p.y))))
  ctx.stroke()
  ctx.restore()
  sc.mission.waypoints.forEach((p, i) => {
    ctx.fillStyle = 'rgba(228, 235, 240, 0.55)'
    ctx.beginPath()
    ctx.arc(px(v, p.x), py(v, p.y), 2.5, 0, Math.PI * 2)
    ctx.fill()
    label(ctx, String(i + 1), px(v, p.x) + 4, py(v, p.y) - 4, 'rgba(228, 235, 240, 0.5)', 9, MONO)
  })
  if (sc.mission.pod) {
    const h = sc.mission.pod.holdPoint
    ctx.strokeStyle = 'rgba(255, 138, 92, 0.6)'
    ctx.beginPath()
    ctx.arc(px(v, h.x), py(v, h.y), 6, 0, Math.PI * 2)
    ctx.stroke()
  }
}

function shapePath(ctx: CanvasRenderingContext2D, v: View, sh: Shape) {
  ctx.beginPath()
  if (sh.type === 'circle') ctx.arc(px(v, sh.x), py(v, sh.y), Math.max(2, sh.r * v.s), 0, Math.PI * 2)
  else ctx.rect(px(v, sh.x), py(v, sh.y + sh.h), sh.w * v.s, sh.h * v.s)
}

function drawObstacle(ctx: CanvasRenderingContext2D, v: View, o: Obstacle, sh: Shape) {
  const style = {
    building: { fill: '#151a20', stroke: '#252d35' },
    vehicle: { fill: '#1d242c', stroke: '#3a4550' },
    barrier: { fill: '#2a2519', stroke: '#76643c' },
    debris: { fill: '#3a3027', stroke: '#93785a' },
  }[o.kind]
  shapePath(ctx, v, sh)
  ctx.fillStyle = style.fill
  ctx.fill()
  ctx.strokeStyle = style.stroke
  ctx.lineWidth = 1
  ctx.stroke()
  if (o.kind === 'building' && sh.type === 'rect') {
    ctx.save()
    shapePath(ctx, v, sh)
    ctx.clip()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)'
    const x0 = px(v, sh.x)
    const y0 = py(v, sh.y + sh.h)
    const w = sh.w * v.s
    const h = sh.h * v.s
    ctx.beginPath()
    for (let d = -h; d < w; d += 7) {
      ctx.moveTo(x0 + d, y0 + h)
      ctx.lineTo(x0 + d + h, y0)
    }
    ctx.stroke()
    ctx.restore()
    return
  }
  if (o.kind === 'vehicle' && sh.type === 'rect') label(ctx, o.label, px(v, sh.x) + 3, py(v, sh.y) - 4, C.dim, 10)
  else if (o.kind === 'debris' || o.kind === 'barrier') {
    const c = sh.type === 'circle' ? { x: sh.x + sh.r, y: sh.y } : { x: sh.x + sh.w, y: sh.y + sh.h / 2 }
    label(ctx, o.id, px(v, c.x) + 3, py(v, c.y) + 3, '#b8a07f', 9, MONO)
  }
}

function drawLidar(ctx: CanvasRenderingContext2D, v: View, sample: Sample, pose: Pose, bow: { x: number; y: number }, a: Assumptions) {
  const bx = px(v, bow.x)
  const by = py(v, bow.y)
  for (const b of sample.beams) {
    const ang = pose.psi + b.angle
    const dx = Math.cos(ang)
    const dy = Math.sin(ang)
    if (b.status === 'unavailable') {
      // no reading: a short grey stub ending in an open ring, never a distance
      const r = Math.max(1.3, 22 / v.s)
      ctx.save()
      ctx.setLineDash([2, 3])
      ctx.strokeStyle = 'rgba(160, 172, 182, 0.75)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(bx, by)
      ctx.lineTo(bx + dx * r * v.s, by - dy * r * v.s)
      ctx.stroke()
      ctx.restore()
      ctx.strokeStyle = 'rgba(160, 172, 182, 0.9)'
      ctx.beginPath()
      ctx.arc(bx + dx * r * v.s, by - dy * r * v.s, 2.2, 0, Math.PI * 2)
      ctx.stroke()
      continue
    }
    const range = b.status === 'echo' && b.range !== null ? b.range : a.lidarRange
    ctx.strokeStyle = b.status === 'echo' ? 'rgba(76, 201, 224, 0.85)' : 'rgba(76, 201, 224, 0.13)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(bx, by)
    ctx.lineTo(bx + dx * range * v.s, by - dy * range * v.s)
    ctx.stroke()
    if (b.status === 'echo') {
      ctx.fillStyle = C.cyan
      ctx.beginPath()
      ctx.arc(bx + dx * range * v.s, by - dy * range * v.s, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

/**
 * The forward sonar's beam under the water. It gives a distance and no direction, so an
 * echo is drawn as an arc across the whole beam at that distance. No reading: a dashed
 * outline, never a distance.
 */
function drawSonar(ctx: CanvasRenderingContext2D, v: View, sample: Sample, pose: Pose, bow: { x: number; y: number }, a: Assumptions) {
  const bx = px(v, bow.x)
  const by = py(v, bow.y)
  const half = (a.sonarBeamDeg * Math.PI) / 360
  const reach = a.sonarRange * v.s
  const { status, range } = sample.sonar
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(bx, by)
  ctx.arc(bx, by, reach, -pose.psi - half, -pose.psi + half)
  ctx.closePath()
  if (status === 'unavailable') {
    ctx.setLineDash([2, 3])
    ctx.strokeStyle = 'rgba(160, 172, 182, 0.6)'
  } else {
    ctx.fillStyle = C.sonarFill
    ctx.fill()
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.3)'
  }
  ctx.lineWidth = 1
  ctx.stroke()
  if (status === 'echo' && range !== null) {
    ctx.setLineDash([])
    ctx.strokeStyle = C.sonar
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(bx, by, range * v.s, -pose.psi - half, -pose.psi + half)
    ctx.stroke()
  }
  ctx.restore()
}

/** the track so far, coloured by what the controller was doing */
function drawTrail(ctx: CanvasRenderingContext2D, v: View, run: RunResult, t: number, pose: Pose) {
  if (!run.samples.length) return
  const last = sampleIndex(run, t)
  const tone = (s: Sample) => (s.failsafe ? C.fail : s.mode === 'return' || s.mode === 'cutoff' ? C.warn : s.mode === 'hold' || s.mode === 'withdraw' ? C.pod : C.cyan)
  ctx.lineWidth = 1.6
  ctx.lineJoin = 'round'
  let i = 0
  while (i < last) {
    const color = tone(run.samples[i + 1])
    ctx.strokeStyle = color
    ctx.globalAlpha = 0.75
    ctx.beginPath()
    ctx.moveTo(px(v, run.samples[i].x), py(v, run.samples[i].y))
    while (i < last && tone(run.samples[i + 1]) === color) {
      i++
      ctx.lineTo(px(v, run.samples[i].x), py(v, run.samples[i].y))
    }
    ctx.stroke()
  }
  ctx.strokeStyle = tone(run.samples[last])
  ctx.beginPath()
  ctx.moveTo(px(v, run.samples[last].x), py(v, run.samples[last].y))
  ctx.lineTo(px(v, pose.x), py(v, pose.y))
  ctx.stroke()
  ctx.globalAlpha = 1
}

function drawHeat(ctx: CanvasRenderingContext2D, v: View, kind: 'human' | 'warm-object', id: string, x: number, y: number, st: HeatState, visible: number) {
  const color =
    st === 'confirmed' ? (kind === 'human' ? C.pass : C.fail) : st === 'candidate' ? C.warn : st === 'rejected' ? (kind === 'human' ? C.fail : C.dim) : kind === 'human' ? '#c9d4dc' : '#a08c78'
  const X = px(v, x)
  const Y = py(v, y)
  const r = Math.max(4, 0.25 * v.s)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = 1.5
  if (kind === 'human') {
    ctx.beginPath()
    ctx.arc(X, Y, r, 0, Math.PI * 2)
    ctx.globalAlpha = 0.25
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(X, Y, 1.8, 0, Math.PI * 2)
    ctx.fill()
    if (visible < 1) {
      // the hidden share of the signature
      ctx.fillStyle = 'rgba(58, 48, 39, 0.9)'
      ctx.beginPath()
      ctx.moveTo(X, Y)
      ctx.arc(X, Y, r + 1, -Math.PI / 2, -Math.PI / 2 + (1 - visible) * Math.PI * 2)
      ctx.closePath()
      ctx.fill()
    }
  } else {
    ctx.globalAlpha = 0.25
    ctx.fillRect(X - r, Y - r * 0.6, 2 * r, 1.2 * r)
    ctx.globalAlpha = 1
    ctx.strokeRect(X - r, Y - r * 0.6, 2 * r, 1.2 * r)
  }
  if (st === 'rejected') {
    ctx.beginPath()
    ctx.moveTo(X - r, Y - r)
    ctx.lineTo(X + r, Y + r)
    ctx.stroke()
  }
  const word = { none: 'not detected', candidate: 'candidate', confirmed: kind === 'human' ? 'confirmed' : 'false positive', rejected: kind === 'human' ? 'dismissed' : 'rejected' }[st]
  label(ctx, `${id} ${kind === 'human' ? 'person' : 'warm object'}: ${word}`, X + r + 4, Y - r - 2, color, 10)
}

function drawBoat(ctx: CanvasRenderingContext2D, v: View, pose: Pose, sample: Sample | null, a: Assumptions) {
  const X = px(v, pose.x)
  const Y = py(v, pose.y)
  const L = a.hullLength * v.s
  const B = a.beam * v.s
  const hw = Math.max(2, 0.12 * v.s)
  if (L < 30) {
    ctx.strokeStyle = 'rgba(228, 235, 240, 0.45)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(X, Y, 13, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(X, Y)
  ctx.rotate(-pose.psi)
  // thrust plumes behind each hull: cyan forward, amber reverse
  if (sample) {
    for (const [cmd, side] of [
      [sample.cmdL, -1],
      [sample.cmdR, 1],
    ] as const) {
      if (Math.abs(cmd) < 1) continue
      const len = (Math.abs(cmd) / 100) * Math.max(10, 0.6 * v.s)
      ctx.strokeStyle = cmd > 0 ? 'rgba(76, 201, 224, 0.9)' : 'rgba(233, 168, 58, 0.9)'
      ctx.lineWidth = Math.max(1.5, hw * 0.6)
      ctx.beginPath()
      ctx.moveTo(-L / 2, side * (B / 2 - hw / 2))
      ctx.lineTo(-L / 2 - len, side * (B / 2 - hw / 2))
      ctx.stroke()
    }
  }
  ctx.fillStyle = '#93a3af'
  ctx.fillRect(-L * 0.25, -B / 2, Math.max(1.5, 0.04 * v.s), B)
  ctx.fillRect(L * 0.18, -B / 2, Math.max(1.5, 0.04 * v.s), B)
  ctx.fillStyle = C.hull
  for (const side of [-1, 1]) {
    const cy = side * (B / 2 - hw / 2)
    ctx.beginPath()
    ctx.moveTo(-L / 2, cy - hw / 2)
    ctx.lineTo(L * 0.36, cy - hw / 2)
    ctx.lineTo(L / 2, cy)
    ctx.lineTo(L * 0.36, cy + hw / 2)
    ctx.lineTo(-L / 2, cy + hw / 2)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#2b3640'
  ctx.fillRect(-L * 0.16, -B * 0.22, L * 0.3, B * 0.44)
  ctx.restore()
}

function drawOverlay(ctx: CanvasRenderingContext2D, W: number, H: number, v: View, sc: Scene, sample: Sample | null) {
  // scale bar (lifted above the watermark when the canvas is narrow)
  const metres = v.s > 40 ? 1 : v.s > 14 ? 2 : 5
  const len = metres * v.s
  const B = W < 600 ? H - 26 : H
  ctx.fillStyle = 'rgba(8, 17, 26, 0.75)'
  ctx.fillRect(8, B - 30, len + 52, 22)
  ctx.strokeStyle = C.text
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(14, B - 15)
  ctx.lineTo(14 + len, B - 15)
  ctx.moveTo(14.5, B - 19)
  ctx.lineTo(14.5, B - 11)
  ctx.moveTo(14 + len - 0.5, B - 19)
  ctx.lineTo(14 + len - 0.5, B - 11)
  ctx.stroke()
  label(ctx, `${metres} m`, 20 + len, B - 11, C.text, 10, MONO)

  // current
  const sp = sample?.currentSpeed ?? sc.env.currentSpeed
  const dir = (sc.env.currentDirDeg * Math.PI) / 180
  ctx.fillStyle = 'rgba(8, 17, 26, 0.75)'
  ctx.fillRect(8, 8, 150, 22)
  ctx.save()
  ctx.translate(22, 19)
  ctx.rotate(-dir)
  ctx.strokeStyle = C.cyan
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(-7, 0)
  ctx.lineTo(7, 0)
  ctx.moveTo(3, -3.5)
  ctx.lineTo(7, 0)
  ctx.lineTo(3, 3.5)
  ctx.stroke()
  ctx.restore()
  label(ctx, `current ${sp.toFixed(2)} m/s`, 36, 23, C.text, 10, MONO)

  // time
  const tText = sc.run ? `t ${sc.t.toFixed(1)} s` : 'not run'
  ctx.font = `11px ${MONO}`
  const tw = ctx.measureText(tText).width
  ctx.fillStyle = 'rgba(8, 17, 26, 0.75)'
  ctx.fillRect(W - tw - 20, 8, tw + 12, 22)
  label(ctx, tText, W - tw - 14, 23, C.text, 11, MONO)

  // integrity watermark
  ctx.font = `10px ${MONO}`
  const mw = ctx.measureText(INTEGRITY_LABEL).width
  ctx.fillStyle = 'rgba(8, 17, 26, 0.75)'
  ctx.fillRect(W - mw - 20, H - 30, mw + 12, 22)
  label(ctx, INTEGRITY_LABEL, W - mw - 14, H - 15, C.warn, 10, MONO)
}
