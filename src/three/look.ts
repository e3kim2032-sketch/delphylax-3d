/**
 * How the 3D scene is lit and framed. One object per treatment, so a treatment can be
 * compared with another by changing one word.
 *
 *   a  the scene as it is on `main` today (the baseline)
 *   b  the same design pushed further: closer boat, a real key light, soft shadows
 *   c  the same design made cinematic: low camera, one low warm light, haze on the water
 *
 * Eddie picked `c` on Nov 30, 2026 (docs/site-v2/DECISIONS.md). `a` and `b` stay as the
 * record of what it was compared with; the site itself uses SITE_LOOK.
 */
export type V3 = [number, number, number]

export interface Look {
  id: 'a' | 'b' | 'c'
  camera: { pos: V3; look: V3; fov: number }
  exposure: number
  /** the key light: where it comes from (a direction, from the boat towards the light) */
  sun: { dir: V3; color: string; intensity: number; shadows: boolean }
  ambient: { color: string; intensity: number }
  hemi: { sky: string; ground: string; intensity: number }
  /** the coral light behind the boat, and the blue one under it */
  rim: { pos: V3; color: string; intensity: number }
  under: { pos: V3; color: string; intensity: number }
  fog: { color: string; density: number }
  dome: { top: string; mid: string; bottom: string; glow: number; glowTight: number; mist: number; mistColor: string }
  water: { deep: string; sky: string; horizon: string; specPower: number; spec: number; sunPath: number }
  /** mist lying on the water, 0 = none */
  haze: number
  bloom: { intensity: number; threshold: number }
  vignette: number
  /** how strongly the studio reflections show on the boat */
  env: number
}

export const LOOKS: Record<Look['id'], Look> = {
  a: {
    id: 'a',
    camera: { pos: [2.6, 1.1, 4.3], look: [-1.7, 0.1, 0], fov: 40 },
    exposure: 1.1,
    sun: { dir: [3, 6, 2], color: '#c7dcff', intensity: 2.2, shadows: false },
    ambient: { color: '#9fb8cc', intensity: 0.4 },
    hemi: { sky: '#6f94b3', ground: '#101820', intensity: 0.6 },
    rim: { pos: [-3, 1.2, -2.5], color: '#ff6fae', intensity: 3.2 },
    under: { pos: [2.5, -1.2, 2.5], color: '#3b9eff', intensity: 3 },
    fog: { color: '#12283a', density: 0.028 },
    dome: { top: '#0f1519', mid: '#223240', bottom: '#070b0f', glow: 0, glowTight: 8, mist: 0, mistColor: '#223240' },
    water: { deep: '#0d2638', sky: '#2c4a60', horizon: '#3b3244', specPower: 120, spec: 0.9, sunPath: 0 },
    haze: 0,
    bloom: { intensity: 0.95, threshold: 0.62 },
    vignette: 0.85,
    env: 0.9,
  },
  b: {
    id: 'b',
    camera: { pos: [2.6, 1.0, 4.3], look: [-1.6, 0.14, 0], fov: 34.5 },
    exposure: 1.06,
    // a clear key from the camera's side, high enough to shape the cabin and the nose cones
    sun: { dir: [2.4, 4.2, 3.6], color: '#fff0de', intensity: 2.7, shadows: true },
    ambient: { color: '#9fb8cc', intensity: 0.2 },
    hemi: { sky: '#86abc9', ground: '#0c141a', intensity: 0.5 },
    rim: { pos: [-2.6, 1.3, -2.8], color: '#ff7a5c', intensity: 9 },
    under: { pos: [2.2, -0.9, 2.4], color: '#3b9eff', intensity: 2.2 },
    fog: { color: '#12283a', density: 0.022 },
    dome: { top: '#0d1318', mid: '#213445', bottom: '#070b0f', glow: 0.18, glowTight: 6, mist: 0.2, mistColor: '#263c4d' },
    water: { deep: '#0b2233', sky: '#34566f', horizon: '#3b3244', specPower: 90, spec: 1.0, sunPath: 0.25 },
    haze: 0,
    bloom: { intensity: 0.7, threshold: 0.72 },
    vignette: 0.7,
    env: 1.15,
  },
  c: {
    id: 'c',
    // low over the water, a longer lens: the boat fills the frame and the water runs to a horizon
    camera: { pos: [2.55, 0.36, 4.3], look: [-1.12, 0.3, 0], fov: 30 },
    exposure: 1.08,
    // one low warm light, behind the boat and to the left: it rims the cabin and lays a path on the water
    sun: { dir: [-5.2, 1.25, -3.6], color: '#ffa878', intensity: 4.4, shadows: true },
    ambient: { color: '#7f9bb3', intensity: 0.2 },
    hemi: { sky: '#6a8eab', ground: '#0a1116', intensity: 0.55 },
    rim: { pos: [-2.2, 0.9, -2.2], color: '#ff7a5c', intensity: 4 },
    // a cool fill from the camera's side, so the hulls and the cabin keep their own colours
    under: { pos: [2.6, 1.0, 3.4], color: '#a9cdea', intensity: 9 },
    fog: { color: '#14283a', density: 0.04 },
    dome: { top: '#0a0f14', mid: '#172a3b', bottom: '#060a0d', glow: 0.4, glowTight: 20, mist: 0.5, mistColor: '#243c52' },
    water: { deep: '#071a28', sky: '#243e54', horizon: '#2e3344', specPower: 64, spec: 1.5, sunPath: 0.5 },
    haze: 0.6,
    bloom: { intensity: 0.9, threshold: 0.62 },
    vignette: 0.85,
    env: 0.75,
  },
}

/** the look Eddie picked on Nov 30, 2026: Still C (docs/site-v2/DECISIONS.md) */
export const SITE_LOOK: Look = LOOKS.c

/**
 * The look of the small boat stage on the Journey page: the same sea, lit from above the
 * camera so every part reads clearly when it is ringed. (It is look `b`, seen from the
 * stern quarter; the reader can turn the boat.)
 */
export const STAGE_LOOK: Look = {
  ...LOOKS.b,
  camera: { pos: [-3.3, 1.75, 3.55], look: [-0.12, 0.32, 0.05], fov: 34 },
  exposure: 0.98,
  sun: { ...LOOKS.b.sun, dir: [-1.8, 4.4, 3.2] },
  rim: { ...LOOKS.b.rim, pos: [2.6, 1.3, -2.6] },
}
