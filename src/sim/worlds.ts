import type { HeatSource, Obstacle, SubmergedHazard, Vec, WorldSpec } from './types'

/**
 * The test site: a made-up flooded street, 44 m by 26 m, seen from above. Buildings line
 * both sides; the water between them is about 19 m wide. The phone (and the WiFi it
 * makes) is at the west end, beside the launch point. Nothing here is a real place.
 *
 *   y = 26  ┌──────────── buildings (north side) ────────────┐
 *           │                                                 │
 *           │  launch ●   search area (3 lanes, 5 m apart)    │
 *           │                                                 │
 *   y = 0   └──────────── buildings (south side) ────────────┘
 *           x = 0                                         x = 44
 */

export const WIDTH = 44
export const HEIGHT = 26
export const LAUNCH: Vec = { x: 3, y: 13 }
export const OPERATOR: Vec = { x: 1.8, y: 13 }

/** search lanes 5 m apart, west to east and back */
export const SEARCH_LANES: Vec[] = [
  { x: 8, y: 18 },
  { x: 34, y: 18 },
  { x: 34, y: 13 },
  { x: 8, y: 13 },
  { x: 8, y: 8 },
  { x: 34, y: 8 },
]

const rect = (id: string, label: string, kind: Obstacle['kind'], x: number, y: number, w: number, h: number): Obstacle => ({ id, label, kind, drifts: false, shape: { type: 'rect', x, y, w, h } })

export const debris = (id: string, label: string, x: number, y: number, r: number, drifts = true): Obstacle => ({ id, label, kind: 'debris', drifts, shape: { type: 'circle', x, y, r } })

export function person(id: string, x: number, y: number, dT: number, visible = 1, label = 'Simulated person'): HeatSource {
  return { id, label, kind: 'human', x, y, dT, width: 0.4, height: 0.35, visible, drifts: false }
}

export function warmObject(id: string, x: number, y: number, dT: number, label = 'Warm floating object'): HeatSource {
  return { id, label, kind: 'warm-object', x, y, dT, width: 0.7, height: 0.25, visible: 1, drifts: true }
}

export const BUILDINGS: Obstacle[] = [
  rect('BS1', 'Building', 'building', 0, 0, 12, 3.5),
  rect('BS2', 'Building', 'building', 14, 0, 14, 3.5),
  rect('BS3', 'Building', 'building', 30, 0, 14, 3.5),
  rect('BN1', 'Building', 'building', 0, 22.5, 10, 3.5),
  rect('BN2', 'Building', 'building', 12, 22.5, 16, 3.5),
  rect('BN3', 'Building', 'building', 30, 22.5, 14, 3.5),
]

export const PARKED: Obstacle[] = [rect('V1', 'Car, roof above water', 'vehicle', 15, 4, 4.2, 1.8), rect('V2', 'Van, roof above water', 'vehicle', 34, 20.3, 4.4, 1.8)]

export const SUBMERGED_BOLLARD: SubmergedHazard = { id: 'S1', label: 'Submerged bollard', x: 26, y: 8.1, r: 0.25 }

export function street(extra: { obstacles?: Obstacle[]; heat?: HeatSource[]; submerged?: SubmergedHazard[]; parked?: boolean; search?: boolean } = {}): WorldSpec {
  return {
    width: WIDTH,
    height: HEIGHT,
    launch: LAUNCH,
    operator: OPERATOR,
    searchArea: extra.search ? { x: 6, y: 6, w: 30, h: 14 } : null,
    obstacles: [...BUILDINGS, ...(extra.parked === false ? [] : PARKED), ...(extra.obstacles ?? [])],
    heat: extra.heat ?? [],
    submerged: extra.submerged ?? [],
  }
}

/** the standard search world: street, parked vehicles, one submerged hazard on the third lane */
export function searchWorld(heat: HeatSource[], obstacles: Obstacle[] = []): WorldSpec {
  return street({ heat, obstacles, submerged: [SUBMERGED_BOLLARD], search: true })
}
