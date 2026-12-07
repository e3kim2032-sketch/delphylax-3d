import { tx, type Text } from './text'
import type { PartStatus, PriceKind } from './status'

/**
 * The receipt. It starts from the 32 bought parts and the print jobs (plates 1 to 12 and
 * the reprint, 9 lines) of the Nov 13
 * shopping list (`PARTS` and `PRINTING` in research.ts), then applies the facts in
 * docs/site-v2/BRIEF.md section 8.
 *
 * Prices: the amounts came from the Nov 13 shopping list. On Dec 5, 2026 Eddie was asked
 * "Are the won amounts on the receipt exactly what you paid?" and answered "Yes, exactly",
 * so every priced line is marked as paid (`priceKind: 'receipt'`, shown as "Paid"). No
 * shop receipt is on file; the page says so. `unitWon: null` means "no price yet": never
 * guess one.
 *
 * Status: `null` means the build records do not say where the part is now ("place not
 * recorded"). Only statuses the facts support are filled in.
 *
 * Dec 4, 2026: asked why 29 lines had no status, Eddie said "all on the robot except the
 * marker parts". Those lines are now "On the robot", and the six marker-dropper lines are
 * "Spare" (we have them; they are not on the robot), each with a note that carries the
 * date. Seven lines had notes that already said they were off the robot or
 * unplugged; asked about them, Eddie agreed to mark them as their notes say: ESP32 number 2
 * is "Dead", and the fish finder, its printed holder, the GPS, the microphone, the thruster
 * hose clamps and the charger are "Spare". Every line now has a status. "On the robot" means
 * part of the current build and in use (the electronics are still on the bench, not yet
 * inside the box).
 *
 * Dec 7, 2026: Eddie said two SEN0599s (one forward, one down for depth), the fish finder
 * and the fish finder's printed holder (Plate 8) are on the robot. Their lines are "On the
 * robot".
 */
export type Group = 'Body' | 'Power' | 'Control' | 'Sensors' | 'Lights and sound' | 'Pod and markers' | 'Hardware' | 'Tools'
export const GROUP_ORDER: Group[] = ['Body', 'Power', 'Control', 'Sensors', 'Lights and sound', 'Pod and markers', 'Hardware', 'Tools']

export interface Material {
  id: string
  name: Text
  /** what it does on the robot, in plain words */
  does: Text
  group: Group
  /** how many; null when the records do not give a count (the page then prints the name alone) */
  qty: number | null
  /** price of one, in won; null = no price yet */
  unitWon: number | null
  priceKind: PriceKind | null
  status: PartStatus | null
  /** a short note: why it is dead, spare, cancelled or not confirmed */
  note: Text | null
  /** id in failures.ts, when this line has a failure story */
  failureId: string | null
}

export const MATERIALS: Material[] = [
  // ---- Body ----
  { id: 'pvc-pipe', name: tx('PVC pipe'), does: tx('The two hulls. Each is a pipe, 114 mm wide, cut to 76 cm.'), group: 'Body', qty: 2, unitWon: 8000, priceKind: 'receipt', status: 'ON', note: null, failureId: null },
  { id: 'deck-sheet', name: tx('Deck sheet'), does: tx('The flat deck that joins the two hulls. 8 mm black foam PVC.'), group: 'Body', qty: 1, unitWon: 15000, priceKind: 'receipt', status: 'ON', note: null, failureId: null },
  { id: 'cabin-box', name: tx('Electronics box'), does: tx('A food box on the deck, for the electronics.'), group: 'Body', qty: 1, unitWon: 5000, priceKind: 'receipt', status: 'ON', note: tx('The box is done. The electronics are not inside it yet.'), failureId: null },
  { id: 'cable-glands', name: tx('Cable glands'), does: tx('Fittings that let cables into the box.'), group: 'Body', qty: 6, unitWon: 700, priceKind: 'receipt', status: 'ON', note: tx('The 12 mm holes were too tight and were widened to 14 mm.'), failureId: 'gland-holes' },
  { id: 'spray-foam', name: tx('Spray foam'), does: tx('Urethane foam for inside the pipes.'), group: 'Body', qty: 1, unitWon: 6000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'epoxy', name: tx('Epoxy'), does: tx('Two-part glue for the nose and tail cones.'), group: 'Body', qty: 1, unitWon: 6000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'sealant', name: tx('Silicone sealant'), does: tx('Seals holes and seams.'), group: 'Body', qty: 1, unitWon: 4000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'velcro', name: tx('Velcro strips'), does: tx('Hold the cabin shell on the box.'), group: 'Body', qty: 1, unitWon: 3000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'reflective-tape', name: tx('Reflective tape'), does: tx('Waterproof tape for the pipe bottoms.'), group: 'Body', qty: 1, unitWon: 5000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },

  // ---- Power ----
  { id: 'thrusters', name: tx('Underwater thruster'), does: tx('Meant to push the boat. Running one faster than the other is meant to steer it.'), group: 'Power', qty: 2, unitWon: 50000, priceKind: 'receipt', status: 'ON', note: null, failureId: 'lock-nuts' },
  { id: 'thruster-brackets', name: tx('Metal thruster brackets'), does: tx('Hold each thruster by its base.'), group: 'Power', qty: null, unitWon: null, priceKind: null, status: 'ON', note: tx('They replaced clamping around the thruster body, which spins.'), failureId: 'thruster-clamp' },
  { id: 'escs', name: tx('Speed controller (ESC)'), does: tx('One per thruster. Sets how fast it spins, forward or reverse.'), group: 'Power', qty: 2, unitWon: 15000, priceKind: 'receipt', status: 'ON', note: null, failureId: null },
  { id: 'battery', name: tx('Battery'), does: tx('A 3-cell lithium pack, 11.1 V. Powers the thrusters and the electronics.'), group: 'Power', qty: 1, unitWon: 30000, priceKind: 'receipt', status: 'ON', note: tx('Run time has not been measured.'), failureId: null },
  { id: 'wires-fuse', name: tx('Wires and fuse'), does: tx('Carry power from the battery. The fuse cuts it if a wire shorts.'), group: 'Power', qty: 1, unitWon: 8000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'converter', name: tx('5 V converter'), does: tx('Steps the 12 V battery power down to 5 V.'), group: 'Power', qty: 1, unitWon: 3000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },

  // ---- Control ----
  { id: 'controller', name: tx('Controller, in use now'), does: tx('The robot’s computer. Today it is controlled from a phone web page over WiFi.'), group: 'Control', qty: 1, unitWon: null, priceKind: null, status: 'ON', note: null, failureId: null },
  { id: 'esp32-1', name: tx('ESP32 number 1'), does: tx('Was the robot’s computer.'), group: 'Control', qty: 1, unitWon: null, priceKind: null, status: 'DEAD', note: tx('Overheated and died on Nov 22.'), failureId: 'esp32-1' },
  { id: 'esp32-2', name: tx('ESP32 number 2'), does: tx('Was the robot’s computer.'), group: 'Control', qty: 1, unitWon: null, priceKind: null, status: 'DEAD', note: tx('Damaged on Nov 27 by a wire in the wrong place, and replaced. Eddie confirmed on Dec 4 that it is dead.'), failureId: 'esp32-2' },
  { id: 'terminal-board', name: tx('ESP32 terminal board'), does: tx('Screw terminals, so wires are held tight.'), group: 'Control', qty: 1, unitWon: 5000, priceKind: 'receipt', status: 'ON', note: null, failureId: 'heat-camera' },
  { id: 'wago', name: tx('Lever connectors'), does: tx('Join wires without soldering.'), group: 'Control', qty: 1, unitWon: 6000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },

  // ---- Sensors ----
  { id: 'heat-camera', name: tx('Heat camera'), does: tx('Shows warm things as a live picture on the phone. It cannot see under water.'), group: 'Sensors', qty: 1, unitWon: 35000, priceKind: 'receipt', status: 'ON', note: null, failureId: 'heat-camera' },
  { id: 'leak-sensor', name: tx('Leak sensor'), does: tx('Senses water inside the box.'), group: 'Sensors', qty: 1, unitWon: 1000, priceKind: 'receipt', status: 'ON', note: tx('Wired. Its motor cut-off is not in the current program.'), failureId: null },
  { id: 'lidar', name: tx('LiDAR'), does: tx('A laser scanner, to map what is above the water.'), group: 'Sensors', qty: 1, unitWon: null, priceKind: null, status: 'WAITING', note: tx('Arrived. Not tested.'), failureId: null },
  { id: 'fish-finder', name: tx('Fish finder (Lucky)'), does: tx('Sonar, first try. It only shows depth on its own screen.'), group: 'Sensors', qty: 1, unitWon: 100000, priceKind: 'receipt', status: 'ON', note: tx('The backup sonar. On the robot (Eddie, Dec 7, 2026).'), failureId: 'sonar-1' },
  { id: 'sen0599', name: tx('Sonar sensor (DFRobot SEN0599)'), does: tx('Sonar, second try. One points forward, one points down for depth.'), group: 'Sensors', qty: 2, unitWon: null, priceKind: null, status: 'ON', note: tx('The first order was cancelled for slow shipping; the second came. Both on the robot (Eddie, Dec 7, 2026). Their readings show on the phone page since Dec 1.'), failureId: 'sonar-2' },
  { id: 'deeper', name: tx('Sonar (Deeper CHIRP+ 3)'), does: tx('Sonar, third try.'), group: 'Sensors', qty: 1, unitWon: null, priceKind: null, status: 'WAITING', note: tx('Arrived Nov 29. It would not charge.'), failureId: 'sonar-3' },
  { id: 'tilt-sensor', name: tx('Tilt sensor'), does: tx('Was the tip-over stop.'), group: 'Sensors', qty: 1, unitWon: 3000, priceKind: 'receipt', status: 'DEAD', note: tx('Killed by the wiring mistake that damaged ESP32 number 2. Removed for good on Nov 28.'), failureId: 'tilt-sensor' },
  { id: 'gps', name: tx('GPS'), does: tx('Meant to tell where the boat is.'), group: 'Sensors', qty: 1, unitWon: 15000, priceKind: 'receipt', status: 'SPARE', note: tx('Worked on the bench on Nov 21–22. Disconnected now, and not on the robot. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'compass', name: tx('Compass'), does: tx('Would tell which way the boat points.'), group: 'Sensors', qty: 1, unitWon: 3000, priceKind: 'receipt', status: 'SPARE', note: tx('Arrived without its pins. Not on the robot.'), failureId: 'compass' },
  { id: 'microphone', name: tx('Microphone'), does: tx('Picks up sound.'), group: 'Sensors', qty: 1, unitWon: null, priceKind: null, status: 'SPARE', note: tx('Worked on the bench on Nov 21–22. Disconnected now, and not on the robot. Eddie confirmed this on Dec 4.'), failureId: null },

  // ---- Lights and sound ----
  { id: 'searchlights', name: tx('Searchlight'), does: tx('Two LED searchlights.'), group: 'Lights and sound', qty: 2, unitWon: 2500, priceKind: 'receipt', status: 'ON', note: null, failureId: null },
  { id: 'light-strips', name: tx('Red and green light strips'), does: tx('Coloured lights on the boat.'), group: 'Lights and sound', qty: null, unitWon: null, priceKind: null, status: 'ON', note: null, failureId: null },
  { id: 'amplifier', name: tx('Amplifier'), does: tx('Drives the speaker.'), group: 'Lights and sound', qty: 1, unitWon: 5000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'speaker', name: tx('Speaker'), does: tx('Makes sound.'), group: 'Lights and sound', qty: 1, unitWon: null, priceKind: null, status: 'WAITING', note: tx('It still whines with the battery connected.'), failureId: 'speaker-whine' },

  // ---- Pod and markers ----
  { id: 'pod', name: tx('Delphylax Pod'), does: tx('A dolphin-shaped float, about 372 mm long, for the robot to leave beside a person.'), group: 'Pod and markers', qty: 1, unitWon: null, priceKind: null, status: 'ON', note: tx('Glued and sealed. Its release servo is not built. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'servo', name: tx('Servo'), does: tx('A small motor, bought to turn the marker disc.'), group: 'Pod and markers', qty: 1, unitWon: 2500, priceKind: 'receipt', status: 'SPARE', note: tx('The marker dropper was removed from the robot. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'rescue-ring', name: tx('Rescue ring'), does: tx('A float ring, about 20 cm.'), group: 'Pod and markers', qty: 1, unitWon: 10000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'glow-markers', name: tx('Glow markers'), does: tx('Mini lights, about 5 mm, bought to mark a spot in the water.'), group: 'Pod and markers', qty: 10, unitWon: 500, priceKind: 'receipt', status: 'SPARE', note: tx('The marker dropper was removed from the robot. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'sinkers', name: tx('Sinkers and line'), does: tx('Weights and 3 m lines for the glow markers.'), group: 'Pod and markers', qty: 1, unitWon: 5000, priceKind: 'receipt', status: 'SPARE', note: tx('The marker dropper was removed from the robot. Eddie confirmed this on Dec 4.'), failureId: null },

  // ---- Hardware ----
  { id: 'bolt-kit', name: tx('M4 bolt kit'), does: tx('Stainless bolts, nuts and washers.'), group: 'Hardware', qty: 1, unitWon: 9000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'pipe-clamps', name: tx('Hose clamp (pipe)'), does: tx('Stainless clamps around the pipes.'), group: 'Hardware', qty: 6, unitWon: 1000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'thruster-clamps', name: tx('Hose clamp (thruster)'), does: tx('Bought to clamp around each thruster body.'), group: 'Hardware', qty: 4, unitWon: 800, priceKind: 'receipt', status: 'SPARE', note: tx('Not used: the thruster body spins. Brackets hold it instead. Eddie confirmed this on Dec 4.'), failureId: 'thruster-clamp' },

  // ---- Tools ----
  { id: 'charger', name: tx('Charger'), does: tx('Charges the battery. It stays on the bench.'), group: 'Tools', qty: 1, unitWon: 8000, priceKind: 'receipt', status: 'SPARE', note: tx('A tool, not a part of the robot. Eddie confirmed this on Dec 4.'), failureId: null },
]

/** The printed parts: the plates of the first print run, and the reprint. */
export interface PrintedPart {
  id: string
  plate: Text
  parts: Text
  job: Text
  won: number
  priceKind: PriceKind
  status: PartStatus | null
  note: Text | null
  failureId: string | null
}

export const PRINTED: PrintedPart[] = [
  { id: 'print-nose', plate: tx('Plates 1 and 2'), parts: tx('Nose cones, one each'), job: tx('The pointed front of each hull.'), won: 18000, priceKind: 'receipt', status: 'ON', note: null, failureId: null },
  { id: 'print-tail', plate: tx('Plates 3 and 4'), parts: tx('Tail cone, 2 saddles and 1 thruster mount each'), job: tx('The back of each hull. Saddles hold the deck.'), won: 14000, priceKind: 'receipt', status: 'ON', note: tx('The saddles and thruster mounts came with support pillars in the slots and were reprinted. Eddie confirmed this on Dec 4.'), failureId: 'saddle-supports' },
  { id: 'print-rack', plate: tx('Plate 5'), parts: tx('Marker rack, 4 tubes'), job: tx('Made to hold glow markers over the water.'), won: 4000, priceKind: 'receipt', status: 'SPARE', note: tx('The marker dropper was removed from the robot. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'print-disc', plate: tx('Plate 6'), parts: tx('Marker disc'), job: tx('Made to turn and drop one marker at a time.'), won: 1500, priceKind: 'receipt', status: 'SPARE', note: tx('The marker dropper was removed from the robot. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'print-fin', plate: tx('Plate 7'), parts: tx('Fin, sensor bezel, sensor bracket'), job: tx('The fin, and the front frame for the sensors and lights.'), won: 4000, priceKind: 'receipt', status: 'ON', note: tx('Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'print-holder', plate: tx('Plate 8'), parts: tx('Sonar holder'), job: tx('Holds the fish finder at the front.'), won: 1000, priceKind: 'receipt', status: 'ON', note: tx('Zip ties did not hold the fish finder in it. It was glued. On the robot (Eddie, Dec 7, 2026).'), failureId: 'finder-zipties' },
  { id: 'print-shroud', plate: tx('Plate 9'), parts: tx('Marker shroud'), job: tx('A low cover for the marker tubes and servo.'), won: 2500, priceKind: 'receipt', status: 'SPARE', note: tx('The marker dropper was removed from the robot. Eddie confirmed this on Dec 4.'), failureId: null },
  { id: 'print-shell', plate: tx('Plates 10 to 12'), parts: tx('Cabin shell: front, middle, back'), job: tx('The cover over the box, with the dolphin fin.'), won: 12000, priceKind: 'receipt', status: 'ON', note: tx('Notched where two side cable glands hit it.'), failureId: 'glands-shell' },
  { id: 'print-reprint', plate: tx('Reprint'), parts: tx('4 saddles and 2 thruster mounts, one plate'), job: tx('The second try, printed with supports off.'), won: 16610, priceKind: 'receipt', status: 'ON', note: tx('From the print shop checkout page, including 3,700 won shipping. The receipt is not on file yet. Eddie confirmed this on Dec 4.'), failureId: 'saddle-supports' },
]

/**
 * "What it cost us to learn": the dead, wrong and replaced parts. An explicit list, so
 * the count is a decision and not a side effect of a filter. The Deeper CHIRP+ 3 is not
 * on it yet: it would not charge, and its outcome is still open. Plates 3 and 4 are not
 * on it either: only their saddles and mounts were reprinted, the tail cones were fine.
 */
export const LEARNED_IDS = ['esp32-1', 'esp32-2', 'tilt-sensor', 'fish-finder', 'sen0599', 'compass', 'thruster-clamps'] as const

/**
 * The Nov 13 planning estimate (32 bought parts + printing), from research.ts and
 * public/cost-notes.html. It counts parts that are not on the robot and misses some
 * that are, so it is shown as "being recounted" until every line has a status and price.
 */
export const PLANNING_ESTIMATE = {
  date: '2026-11-13',
  partsWon: 461900,
  printingWon: 73610,
  totalWon: 535510,
  /** won per US dollar used for the "about $" figures */
  usdRate: 1400,
  costNotesHref: 'cost-notes.html',
} as const
