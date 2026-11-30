import type { PartId } from './research'

/**
 * Where on the boat each failure happened, for the Journey page's 3D highlight. The part
 * ids are the ones the 3D model already uses (PARTS_LEGEND in research.ts).
 *
 * `null` means there is nothing on the boat to point at: a part that was never fitted,
 * an order that never came, an idea that was dropped, or an earlier robot. Those cards
 * highlight nothing.
 */
export const FAILURE_PART: Record<string, PartId | null> = {
  // earlier robots: not this boat
  'v4-motors': null,
  'v7-lid': null,
  'floodscout-weak': null,
  // Delphylax
  'saddle-supports': 'deck',
  'gland-holes': 'box',
  'finder-zipties': 'sensors',
  'glands-shell': 'box',
  'serial-newline': 'thrusters',
  'lock-nuts': 'thrusters',
  'thruster-clamp': 'thrusters',
  'sonar-1': 'sensors',
  // cancelled because shipping was too slow: it never reached the boat
  'sonar-2': null,
  // arrived without pins and is not on the robot
  compass: null,
  // the model has no speaker to point at
  'speaker-whine': null,
  'esp32-1': 'esp32',
  'esp32-2': 'esp32',
  // removed for good: it is no longer on the boat
  'tilt-sensor': null,
  'heat-camera': 'sensors',
  // would not charge: it is not on the boat
  'sonar-3': null,
}
