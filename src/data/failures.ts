import { tx, type Text } from './text'
import type { Cause, FailureStamp } from './status'

/**
 * Every failure, oldest first within its version. Source: docs/site-v2/BRIEF.md
 * section 8. Stamps and cause tags are the first fill approved in DECISIONS.md.
 *
 * Four lines per card: what we tried, what happened, the fix, the rule we follow now.
 * A line the build records do not give is `null` and is not drawn: never write a
 * placeholder, and never invent a rule. The four lines together are at most 60 words.
 *
 * Dates come from the team's build records (DECISIONS.md, "Still C and the dial dates").
 * `date` is the day itself, or, when `by` is true, the latest day it could have happened:
 * the card then reads "by Nov 22", never an exact day. A failure the records give no day
 * for has `date: null`: it reads "date not recorded" and stays off the build dial. No
 * failure is ever placed on a guessed day.
 */
export interface Failure {
  id: string
  /** id in versions.ts, or 'floodscout-end' for the failure that ended the Floodscout line */
  versionId: string
  date: string | null
  /** true when `date` is the latest day it could have happened, not the day itself */
  by: boolean
  title: Text
  tried: Text
  happened: Text
  fix: Text | null
  rule: Text | null
  stamp: FailureStamp
  /** the day the stamp became true, only where the build records give it; printed under the stamp */
  stampDate?: string
  cause: Cause | null
}

const BATTERY_RULE = tx('Battery out before touching any wire.')

export const FAILURES: Failure[] = [
  // ---- Floodscout ----
  {
    id: 'v4-motors',
    versionId: 'floodscout-v4',
    date: null,
    by: false,
    title: tx('The motors did not fit the print'),
    tried: tx('Fitted the small motors into the printed hull.'),
    happened: tx('They did not fit.'),
    fix: tx('Carved the print with a soldering iron.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'v7-lid',
    versionId: 'floodscout-v7',
    date: null,
    by: false,
    title: tx('The lid screws would not go in'),
    tried: tx('Fitted the lid with screws.'),
    happened: tx('The screws would not go in.'),
    fix: tx('Taped the lid.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'floodscout-weak',
    versionId: 'floodscout-end',
    date: null,
    by: false,
    title: tx('Too small and too weak for a real flood'),
    tried: tx('Built Floodscout small, with toy motors.'),
    happened: tx('It was too weak for real flood water.'),
    fix: tx('Switched to a street-flood rescue boat on PVC pipe hulls, then added brushless thrusters.'),
    rule: null,
    stamp: 'REPLACED',
    cause: 'idea',
  },

  // ---- Delphylax ----
  {
    id: 'saddle-supports',
    versionId: 'delphylax',
    date: '2026-11-09',
    by: false,
    title: tx('Support pillars stuck in the printed slots'),
    tried: tx('Had the saddles and thruster mounts 3D-printed.'),
    happened: tx('They arrived with support pillars stuck in the slots.'),
    fix: tx('Reprinted with supports off.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'gland-holes',
    versionId: 'delphylax',
    date: '2026-11-22',
    by: true,
    title: tx('Cable gland holes too tight'),
    tried: tx('Drilled the cable gland holes at 12 mm.'),
    happened: tx('They were too tight.'),
    fix: tx('Widened them to 14 mm.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'finder-zipties',
    versionId: 'delphylax',
    date: '2026-11-21',
    by: false,
    title: tx('Zip ties did not hold the fish finder'),
    tried: tx('Held the fish finder in its holder with zip ties.'),
    happened: tx('The zip ties did not hold it.'),
    fix: tx('Glued it.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'glands-shell',
    versionId: 'delphylax',
    date: '2026-11-23',
    by: false,
    title: tx('Cable glands hit the cabin shell'),
    tried: tx('Fitted the cabin shell over the box and its cable glands.'),
    happened: tx('Two side cable glands hit the shell.'),
    fix: tx('Notched the shell.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'serial-newline',
    versionId: 'delphylax',
    date: '2026-11-25',
    by: true,
    title: tx('The first thruster test stopped instantly'),
    tried: tx('Ran the first thruster test.'),
    happened: tx('It stopped instantly. A stray newline from the serial monitor counted as the stop key.'),
    fix: tx('Fixed in the settings and the code.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'software',
  },
  {
    id: 'lock-nuts',
    versionId: 'delphylax',
    date: '2026-11-26',
    by: true,
    title: tx('Motors spun, propellers did not'),
    tried: tx('Ran the thrusters.'),
    happened: tx('The motors spun but the propellers did not.'),
    fix: tx('Fixed with the lock nuts.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'fit',
  },
  {
    id: 'thruster-clamp',
    versionId: 'delphylax',
    date: '2026-11-29',
    by: false,
    title: tx('The thruster cannot be clamped'),
    tried: tx('Planned to clamp each thruster around its body.'),
    happened: tx('The whole thruster body spins with the propeller, so it cannot be clamped there.'),
    fix: tx('Held it by its base with metal brackets instead.'),
    rule: null,
    stamp: 'REPLACED',
    cause: 'fit',
  },
  {
    id: 'sonar-1',
    versionId: 'delphylax',
    date: '2026-11-19',
    by: false,
    title: tx('Sonar, first try: the fish finder'),
    tried: tx('Used a Lucky fish finder as the sonar.'),
    happened: tx('It only shows depth on its own screen. It is kept as a backup.'),
    fix: null,
    rule: null,
    stamp: 'REPLACED',
    cause: 'wrong-part',
  },
  {
    id: 'sonar-2',
    versionId: 'delphylax',
    date: '2026-11-27',
    by: false,
    title: tx('Sonar, second try: the first order never came'),
    tried: tx('Ordered a DFRobot SEN0599 sonar sensor.'),
    happened: tx('Shipping was too slow, so we cancelled the order.'),
    fix: tx('Ordered it again. Two are on the robot, one pointing forward and one down for depth, and their readings show on the phone page (Dec 1).'),
    rule: null,
    stamp: 'FIXED',
    cause: 'shipping',
  },
  {
    id: 'compass',
    versionId: 'delphylax',
    date: '2026-11-20',
    by: false,
    title: tx('The compass came without pins'),
    tried: tx('Ordered a compass.'),
    happened: tx('It arrived without its pins attached, and we do not solder. It is not on the robot.'),
    fix: null,
    rule: null,
    stamp: 'DROPPED',
    cause: 'wrong-part',
  },
  {
    id: 'speaker-whine',
    versionId: 'delphylax',
    date: '2026-11-28',
    by: true,
    title: tx('The speaker whines'),
    tried: tx('Connected the speaker.'),
    happened: tx('It makes a whine with the battery connected.'),
    fix: null,
    rule: null,
    stamp: 'OPEN',
    cause: null,
  },
  {
    id: 'esp32-1',
    versionId: 'delphylax',
    date: '2026-11-22',
    by: false,
    title: tx('ESP32 number 1 overheated'),
    tried: tx('Wired a heat camera with the battery and USB both connected.'),
    happened: tx('ESP32 number 1 overheated and died right after.'),
    fix: tx('Replaced by ESP32 number 2.'),
    rule: null,
    stamp: 'REPLACED',
    cause: 'wiring',
  },
  {
    id: 'esp32-2',
    versionId: 'delphylax',
    date: '2026-11-27',
    by: false,
    title: tx('One wire in the wrong place'),
    tried: tx('Moved a ground wire with the battery still plugged in.'),
    happened: tx('It went into the 12 V connector, and ESP32 number 2 was damaged.'),
    fix: null,
    rule: BATTERY_RULE,
    stamp: 'REPLACED',
    cause: 'wiring',
  },
  {
    id: 'tilt-sensor',
    versionId: 'delphylax',
    date: '2026-11-28',
    by: false,
    title: tx('The tip-over stop is gone'),
    tried: tx('Moved a ground wire with the battery still plugged in.'),
    happened: tx('The same mistake that damaged ESP32 number 2 killed the tilt sensor. It was removed for good on Nov 28, so the robot has no tip-over safety stop now.'),
    fix: null,
    rule: BATTERY_RULE,
    stamp: 'DROPPED',
    stampDate: '2026-11-28',
    cause: 'wiring',
  },
  {
    id: 'heat-camera',
    versionId: 'delphylax',
    date: '2026-11-29',
    by: false,
    title: tx('The heat camera kept “disappearing”'),
    tried: tx('Plugged the heat camera’s wires into socket holes on the controller board.'),
    happened: tx('It kept “disappearing” for days. The wires sat loosely and lost contact when moved.'),
    fix: tx('Direct wiring, code that retries, and the wires moved to screw terminals.'),
    rule: null,
    stamp: 'FIXED',
    cause: 'wiring',
  },
  {
    id: 'sonar-3',
    versionId: 'delphylax',
    date: '2026-11-29',
    by: false,
    title: tx('Sonar, third try: it would not charge'),
    tried: tx('Bought a Deeper CHIRP+ 3.'),
    happened: tx('It arrived on Nov 29 and would not charge.'),
    fix: null,
    rule: null,
    stamp: 'OPEN',
    cause: null,
  },
]
