/**
 * Where the boat's searchlights point. Three parts of the scene share it: the boat turns
 * its lamps towards the point and reports where the lamps are, the scene decides where to
 * aim (the reader's pointer, or a slow sweep), and the water draws the pool of light.
 * Plain numbers, so this file needs no three.js.
 */
export const beam = {
  /** the point on the water the lamps are aimed at (world x and z) */
  x: 0,
  z: 0,
  /** where the lamps are, and the way the bow faces (world, on the water plane) */
  ox: 0,
  oz: 0,
  fx: 0,
  fz: -1,
  /** 0 = lamps off, 1 = lamps on */
  power: 0,
  /** true once the boat has reported where its lamps are */
  ready: false,
}
export type Beam = typeof beam
