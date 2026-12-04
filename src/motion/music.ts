/**
 * THE SOUND OF THE FILM, made in the browser. Nothing is downloaded and no recording is
 * used: every sound here is synthesised with the Web Audio API, so there is no one else's
 * music in it.
 *
 *   rain      filtered noise, always there
 *   a pad     slow chords, each fading into the next
 *   bells     single soft notes from the same scale, at uneven intervals, with an echo
 *   plucks    a light pattern of short notes, only in the hopeful half
 *
 * The music has two moods (Eddie, Dec 4, 2026: "kinda sad at first and happier after the
 * robot comes out"). SAD, while it rains on the city: D minor, low and slow, few bells,
 * each one falling, the rain loud. HOPEFUL, once the boat is on the water: D major, brighter
 * and quicker, rising bells, the plucked pattern, the rain further off. `setMood` turns
 * from one to the other: the old chord fades fast so the two keys never ring together.
 *
 *   ping      the sonar's note, when the simulated search sends one
 *   splash    the Pod meeting the water
 *   swell     the flood rising at the start
 *
 * Under water everything is muffled (`setDepth`). A browser only lets sound start after a
 * click or a key press, so `start()` must be called from one. It pauses with the tab.
 */
type Ctx = AudioContext

let ctx: Ctx | null = null
let bus: GainNode | null = null
let master: GainNode | null = null
let muffle: BiquadFilterNode | null = null
let echo: DelayNode | null = null
let hall: ConvolverNode | null = null
let timer = 0
let on = false
let nextChord = 0
let nextBell = 0
let chordAt = 0

/** sad: D minor, G minor, B flat, and an A left hanging */
const SAD = [
  [73.42, 110.0, 146.83, 174.61, 329.63], // D minor, with its ninth
  [98.0, 146.83, 196.0, 233.08], // G minor
  [58.27, 87.31, 146.83, 220.0, 261.63], // B flat, with its seventh
  [55.0, 110.0, 164.81, 220.0, 293.66], // A, its fourth not resolved
]
/** hopeful: D, A, B minor, G. `arp` is what the plucks play over each */
const GLAD = [
  { pad: [73.42, 110.0, 146.83, 185.0, 220.0, 329.63], arp: [293.66, 369.99, 440.0, 493.88, 587.33, 440.0, 659.25, 493.88] }, // D, with its ninth
  { pad: [69.3, 110.0, 164.81, 220.0, 277.18], arp: [329.63, 440.0, 554.37, 440.0, 659.25, 554.37, 493.88, 440.0] }, // A over C sharp
  { pad: [61.74, 92.5, 123.47, 146.83, 185.0, 220.0], arp: [293.66, 369.99, 493.88, 369.99, 587.33, 493.88, 440.0, 369.99] }, // B minor
  { pad: [98.0, 146.83, 196.0, 246.94, 293.66], arp: [293.66, 392.0, 493.88, 392.0, 587.33, 493.88, 659.25, 440.0] }, // G
]
const SAD_BELLS = [440.0, 392.0, 349.23, 329.63, 293.66, 261.63]
const GLAD_BELLS = [440.0, 493.88, 587.33, 659.25, 739.99, 880.0]

/** 0 sad, 1 hopeful: what the film asks for, and what is playing */
let wanted = 0
let mood = 0
let rain: GainNode | null = null
let nextPluck = 0
let pluckAt = 0
let glad = GLAD[0]
/** the chords that are still sounding, so a change of mood can fade them */
let ringing: { g: GainNode; until: number }[] = []

function noise(c: Ctx, seconds: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  return buf
}

/** a room to put the notes in: a few seconds of fading noise */
function room(c: Ctx): AudioBuffer {
  const len = Math.floor(c.sampleRate * 3.2)
  const buf = c.createBuffer(2, len, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6)
  }
  return buf
}

function build(c: Ctx) {
  master = c.createGain()
  master.gain.value = 0
  muffle = c.createBiquadFilter()
  muffle.type = 'lowpass'
  muffle.frequency.value = 18000
  bus = c.createGain()
  bus.connect(muffle).connect(master).connect(c.destination)

  hall = c.createConvolver()
  hall.buffer = room(c)
  const hallOut = c.createGain()
  hallOut.gain.value = 0.55
  hall.connect(hallOut).connect(bus)

  echo = c.createDelay(1)
  echo.delayTime.value = 0.42
  const back = c.createGain()
  back.gain.value = 0.36
  echo.connect(back).connect(echo)
  echo.connect(bus)
  echo.connect(hall)

  // the rain: a hiss, and a lower wash under it
  const src = c.createBufferSource()
  src.buffer = noise(c, 3)
  src.loop = true
  const hp = c.createBiquadFilter()
  hp.type = 'highpass'
  hp.frequency.value = 1100
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 7200
  rain = c.createGain()
  rain.gain.value = 1
  rain.connect(bus)
  const hiss = c.createGain()
  hiss.gain.value = 0.075
  src.connect(hp).connect(lp).connect(hiss).connect(rain)
  const band = c.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = 320
  band.Q.value = 0.5
  const wash = c.createGain()
  wash.gain.value = 0.11
  src.connect(band).connect(wash).connect(rain)
  src.start()
}

/** one chord of the pad. Sad: dark, slow to come and slow to go. Hopeful: brighter, and it moves on sooner. */
function chord(c: Ctx, notes: number[], at: number, bright: boolean) {
  if (!bus || !hall) return
  const rise = bright ? 1.8 : 3.5
  const hold = bright ? 4.2 : 6.5
  const end = bright ? 8 : 11.5
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(bright ? 1500 : 760, at)
  if (bright) lp.frequency.linearRampToValueAtTime(2300, at + rise)
  const g = c.createGain()
  g.gain.setValueAtTime(0, at)
  g.gain.linearRampToValueAtTime(bright ? 0.42 : 0.5, at + rise)
  g.gain.setValueAtTime(bright ? 0.42 : 0.5, at + hold)
  g.gain.linearRampToValueAtTime(0, at + end)
  lp.connect(g)
  g.connect(bus)
  g.connect(hall)
  ringing = ringing.filter((r) => r.until > at)
  ringing.push({ g, until: at + end })
  notes.forEach((f, i) => {
    for (const detune of [-5, 6]) {
      const o = c.createOscillator()
      o.type = i < 2 ? 'sine' : 'triangle'
      o.frequency.value = f
      o.detune.value = detune
      const v = c.createGain()
      v.gain.value = i < 2 ? 0.085 : 0.04
      o.connect(v).connect(lp)
      o.start(at)
      o.stop(at + end + 0.5)
    }
  })
}

/** one short plucked note: a soft mallet on wood */
function pluck(c: Ctx, f: number, at: number, loud: number) {
  if (!bus || !echo) return
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(loud, at + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.7)
  g.connect(bus)
  const send = c.createGain()
  send.gain.value = 0.35
  g.connect(send).connect(echo)
  for (const [mult, vol] of [
    [1, 1],
    [4, 0.12],
  ]) {
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f * mult
    const v = c.createGain()
    v.gain.value = vol
    o.connect(v).connect(g)
    o.start(at)
    o.stop(at + 0.75)
  }
}

/** turn to the mood the film wants: the chord that is ringing fades, and the new key begins */
function turn(c: Ctx) {
  mood = wanted
  const now = c.currentTime
  for (const r of ringing) {
    r.g.gain.cancelScheduledValues(now)
    r.g.gain.setTargetAtTime(0, now, 0.45)
  }
  ringing = []
  chordAt = 0
  nextChord = now + 0.5
  nextBell = now + (mood ? 2.2 : 4)
  nextPluck = now + 2.4
  pluckAt = 0
  rain?.gain.setTargetAtTime(mood ? 0.5 : 1, now, 1.6)
  // the turn to hopeful is heard: four bells climbing the new chord
  if (mood) [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => bell(c, f, now + 0.55 + i * 0.16, 0.06))
}

function bell(c: Ctx, f: number, at: number, loud = 0.085) {
  if (!bus || !echo) return
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(loud, at + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, at + 3.4)
  g.connect(bus)
  g.connect(echo)
  for (const [mult, vol] of [
    [1, 1],
    [2, 0.22],
    [3.01, 0.06],
  ]) {
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f * mult
    const v = c.createGain()
    v.gain.value = vol
    o.connect(v).connect(g)
    o.start(at)
    o.stop(at + 3.6)
  }
}

function schedule() {
  if (!ctx || !on) return
  if (wanted !== mood) turn(ctx)
  const now = ctx.currentTime
  if (now + 1 > nextChord) {
    const at = Math.max(now + 0.05, nextChord)
    if (mood) {
      glad = GLAD[chordAt % GLAD.length]
      chord(ctx, glad.pad, at, true)
    } else chord(ctx, SAD[chordAt % SAD.length], at, false)
    chordAt++
    nextChord = at + (mood ? 5.76 : 9.5)
  }
  if (now + 0.5 > nextBell) {
    const at = Math.max(now + 0.05, nextBell)
    if (mood) {
      // hopeful: a note, and often the next one up after it
      const k = Math.floor(Math.random() * (GLAD_BELLS.length - 1))
      bell(ctx, GLAD_BELLS[k], at, 0.07)
      if (Math.random() < 0.6) bell(ctx, GLAD_BELLS[k + 1], at + 0.36, 0.05)
      nextBell = at + 2 + Math.random() * 2.4
    } else {
      // sad: one note, and sometimes the one below it, a long way apart
      const k = Math.floor(Math.random() * (SAD_BELLS.length - 1))
      bell(ctx, SAD_BELLS[k], at, 0.07)
      if (Math.random() < 0.45) bell(ctx, SAD_BELLS[k + 1], at + 0.7, 0.045)
      nextBell = at + 4.2 + Math.random() * 4
    }
  }
  // the plucked pattern, in the hopeful half only: eight to a chord, with a rest now and then
  if (mood && now + 0.4 > nextPluck) {
    const at = Math.max(now + 0.05, nextPluck)
    const k = pluckAt % 8
    if (k === 0 || Math.random() < 0.78) pluck(ctx, glad.arp[k], at, k % 4 === 0 ? 0.075 : 0.05)
    pluckAt++
    nextPluck = at + 0.36
  }
}

function burst(seconds: number, shape: (c: Ctx, g: GainNode, f: BiquadFilterNode, at: number) => void) {
  if (!ctx || !bus || !on) return
  const src = ctx.createBufferSource()
  src.buffer = noise(ctx, seconds)
  const f = ctx.createBiquadFilter()
  const g = ctx.createGain()
  src.connect(f).connect(g).connect(bus)
  if (hall) g.connect(hall)
  shape(ctx, g, f, ctx.currentTime)
  src.start()
}

const onHide = () => {
  if (!ctx) return
  if (document.hidden) void ctx.suspend()
  else if (on) void ctx.resume()
}

export const music = {
  isOn: () => on,
  /** call from a click or a key press */
  start() {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return false
    if (!ctx) {
      ctx = new AC()
      build(ctx)
      document.addEventListener('visibilitychange', onHide)
    }
    void ctx.resume()
    on = true
    mood = wanted
    chordAt = 0
    pluckAt = 0
    nextChord = ctx.currentTime + 0.1
    nextBell = ctx.currentTime + 2.5
    nextPluck = ctx.currentTime + 2
    rain?.gain.setTargetAtTime(mood ? 0.5 : 1, ctx.currentTime, 0.5)
    master?.gain.cancelScheduledValues(ctx.currentTime)
    master?.gain.setTargetAtTime(0.6, ctx.currentTime, 0.9)
    window.clearInterval(timer)
    timer = window.setInterval(schedule, 250)
    schedule()
    return true
  },
  stop() {
    if (!ctx) return
    on = false
    window.clearInterval(timer)
    master?.gain.cancelScheduledValues(ctx.currentTime)
    master?.gain.setTargetAtTime(0, ctx.currentTime, 0.18)
    const c = ctx
    window.setTimeout(() => {
      if (!on) void c.suspend()
    }, 900)
  },
  /** 0: sad (it rains on the city). 1: hopeful (the boat is on the water). Safe to call every frame. */
  setMood(m: 0 | 1) {
    wanted = m
  },
  /** 0 above the water, 1 well under it: everything is muffled on the way down */
  setDepth(d: number) {
    if (!ctx || !muffle || !on) return
    const f = 18000 * Math.pow(420 / 18000, Math.min(1, Math.max(0, d * 2.2)))
    muffle.frequency.setTargetAtTime(f, ctx.currentTime, 0.25)
  },
  /** the sonar's note */
  ping() {
    if (!ctx || !bus || !echo || !on) return
    const at = ctx.currentTime
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.setValueAtTime(1500, at)
    o.frequency.exponentialRampToValueAtTime(1040, at + 0.22)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.16, at + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 1.5)
    o.connect(g)
    g.connect(bus)
    g.connect(echo)
    o.start(at)
    o.stop(at + 1.6)
  },
  /** the Pod meets the water */
  splash() {
    burst(1, (_c, g, f, at) => {
      f.type = 'bandpass'
      f.frequency.setValueAtTime(1500, at)
      f.frequency.exponentialRampToValueAtTime(380, at + 0.7)
      f.Q.value = 0.8
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.3, at + 0.03)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.9)
    })
  },
  /** a part's label arriving: one small dry tick */
  tick() {
    if (!ctx || !bus || !on) return
    const at = ctx.currentTime
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.setValueAtTime(2100, at)
    o.frequency.exponentialRampToValueAtTime(1500, at + 0.05)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(0.07, at + 0.004)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09)
    o.connect(g).connect(bus)
    o.start(at)
    o.stop(at + 0.12)
  },
  /** the boat coming apart: air moving */
  whoosh() {
    burst(1.4, (_c, g, f, at) => {
      f.type = 'bandpass'
      f.Q.value = 0.9
      f.frequency.setValueAtTime(320, at)
      f.frequency.exponentialRampToValueAtTime(2600, at + 0.7)
      f.frequency.exponentialRampToValueAtTime(700, at + 1.3)
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.2, at + 0.45)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.3)
    })
  },
  /** the flood rising */
  swell(seconds = 1.5) {
    burst(seconds + 1, (_c, g, f, at) => {
      f.type = 'lowpass'
      f.frequency.setValueAtTime(180, at)
      f.frequency.exponentialRampToValueAtTime(3600, at + seconds)
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.26, at + seconds * 0.8)
      g.gain.exponentialRampToValueAtTime(0.0001, at + seconds + 0.8)
    })
  },
}
