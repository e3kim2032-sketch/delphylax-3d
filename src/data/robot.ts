import { tx, type Text } from './text'

/**
 * Robot page copy. Every stamp is looked up in status.ts by `claimId`; nothing here
 * carries its own status. Facts: docs/site-v2/BRIEF.md section 8 and DECISIONS.md.
 */

export const HERO = {
  /** the headline is the robot's name (Eddie, Nov 30, 2026: it replaced "Second try works.") */
  headline: tx('Delphylax'),
  sentence: tx('Delphylax is a 94 cm robot boat we are building to search flooded streets, and almost every part of it failed once before it worked.'),
  /** one field, so swapping the model picture for a real photo is a one-line edit (DECISIONS.md 4) */
  picture: {
    file: 'boat.webp',
    alt: tx('3D model of the Delphylax boat: two white pipe hulls with coral nose cones, a deck, a coral cabin with a fin, and the dolphin-shaped Pod on the deck.'),
    kind: 'model' as 'model' | 'photo',
    /** the file's own pixel size, so the page does not jump while it loads */
    width: 1600,
    height: 853,
    caption: tx('3D model, not a photo'),
  },
  /** from the design, not measured (research.ts SPECS) */
  dimensions: { length: tx('About 940 mm, nose to tail'), width: tx('534 mm wide') },
  /** the title block under the drawing, as on the style frame: Drawing / Shown / Width */
  titleblock: {
    drawing: tx('Drawing'),
    drawingValue: tx('Delphylax'),
    shown: tx('Shown'),
    /** the value under "Shown" is `picture.caption` */
    width: tx('Width'),
    widthValue: tx('534 mm'),
  },
  /** three facts, each stamped from status.ts */
  facts: [
    { claimId: 'thrusters', text: tx('Both thrusters spin, run from a phone page over WiFi.') },
    { claimId: 'heat-camera', text: tx('The heat camera shows a live picture on the phone.') },
    { claimId: 'water-test', text: tx('It has not been in the water yet. Nothing is measured.') },
  ],
  journeyLink: tx('See everything that broke'),
} as const

/** "How it works": the parts, in the order a reader would meet them on the boat. */
export interface HowPart {
  id: string
  /** the numbered pin this part has on the 3D model (a PARTS_LEGEND id), or null when the model has no pin for it */
  pin: string | null
  name: Text
  /** what it does, in plain words */
  does: Text
  /** the claim in status.ts that gives this part its stamp, date and evidence */
  claimId: string
}

export const HOW = {
  /** "{n}" is replaced by the number of parts */
  headline: tx('{n} parts. What each one does, and where it stands today.'),
  intro: tx('Each part is followed by what we can prove about it today, with a stamp and a date.'),
  /** printed before a part's stamp: the stamp is about this claim, not about whether the part exists */
  proofLabel: tx('Claim'),
  takeApart: tx('Take it apart'),
  putBack: tx('Put it back'),
  lightsOn: tx('Searchlights on'),
  lightsOff: tx('Searchlights off'),
  /** shown by a part that has a numbered pin on the 3D model; "{n}" is the pin's number */
  pinLabel: tx('Pin {n} on the model'),
  /** the 3D model is older than some of the facts: say so where the reader looks at it */
  modelNote: tx('The 3D model is a drawing of the plan. Where it and this list disagree, the list is right.'),
  parts: [
    { id: 'hulls', pin: 'hulls', name: tx('Hulls'), does: tx('Two PVC pipes, 76 cm long, with 3D-printed nose and tail cones: about 94 cm from nose to tail. They are the floats.'), claimId: 'floats' },
    { id: 'deck-box', pin: 'box', name: tx('Deck and electronics box'), does: tx('A flat deck joins the hulls. A box with cable glands sits on it for the electronics.'), claimId: 'box' },
    { id: 'thrusters', pin: 'thrusters', name: tx('Thrusters'), does: tx('Two brushless underwater thrusters, meant to push the boat. Running one faster than the other is meant to steer it. Metal brackets hold each one by its base.'), claimId: 'thrusters' },
    { id: 'controller', pin: 'esp32', name: tx('Controller and phone control'), does: tx('A small controller board runs the robot. Today it is controlled from a phone web page over WiFi.'), claimId: 'phone' },
    { id: 'battery', pin: 'battery', name: tx('Battery'), does: tx('A 3-cell lithium battery, 11.1 V.'), claimId: 'battery' },
    { id: 'heat-camera', pin: 'sensors', name: tx('Heat camera'), does: tx('Shows warm things as a live picture on the phone. A heat camera cannot see under water.'), claimId: 'heat-camera' },
    { id: 'lights', pin: null, name: tx('Lights'), does: tx('Two searchlights, and red and green light strips.'), claimId: 'lights' },
    { id: 'lidar', pin: null, name: tx('LiDAR'), does: tx('A laser scanner, to map what is above the water.'), claimId: 'lidar' },
    { id: 'sonar', pin: null, name: tx('Sonar'), does: tx('Meant to find things under muddy water.'), claimId: 'sonar' },
    { id: 'leak', pin: null, name: tx('Leak sensor'), does: tx('Meant to stop the motors if water gets into the box.'), claimId: 'leak' },
    { id: 'gps', pin: null, name: tx('GPS'), does: tx('Meant to tell where the boat is.'), claimId: 'gps' },
    { id: 'camera', pin: null, name: tx('Normal camera'), does: tx('Meant to show the rescuer what the boat sees.'), claimId: 'camera' },
    { id: 'pod', pin: 'pod', name: tx('The Pod'), does: tx('A float the robot is meant to leave beside a person. See the next section.'), claimId: 'pod-drop' },
  ] as HowPart[],
} as const

/**
 * The Pod. The interview wording is the team's existing wording, kept as it is until
 * Eddie says otherwise (BRIEF.md section 9).
 */
export const POD = {
  headline: tx('A float the robot can leave behind.'),
  toldBy: tx('What firefighters told us'),
  told: tx('A person who is drowning panics and pushes down with far more strength than normal. Your robot needs a float.'),
  soWeDesigned: tx('So we designed the Delphylax Pod'),
  /** the plan for the Pod: each line carries the stamp of its claim */
  plan: [
    { claimId: 'pod-drop', text: tx('A dolphin-shaped float the robot drops next to a person.') },
    { claimId: 'pod-glow', text: tx('It glows when it touches water so rescuers can see it from far away.') },
    { claimId: 'pod-drop', text: tx('The robot then backs away, so a panicking person grabs the Pod and not the boat.') },
  ],
  /** what exists today */
  real: tx('The Pod is real: about 372 mm long, 169 mm wide and 217 mm tall, with a dorsal fin, a tail and raised DELPHYLAX lettering. It is glued and sealed. Its release servo is not built.'),
  modelCaption: tx('The Pod’s own CAD model'),
  animationClaimId: 'pod-animation',
  replay: tx('Replay the drop'),
  picture: { file: 'pod.webp', width: 1131, height: 666, alt: tx('The Delphylax Pod: a chunky coral dolphin-shaped float with a dorsal fin, a tail and raised DELPHYLAX lettering.') },
} as const

export const PROOF = {
  headline: tx('What is proven. What is not.'),
  /** shown above the board */
  intro: tx('One row per feature.'),
  /** shown only while no row is MEASURED (measuredCount() === 0) */
  noneMeasured: tx('No row is “Measured” yet: nothing has been tested in water.'),
  legend: tx('What each stamp means'),
  columns: { feature: tx('Feature'), stamp: tx('Stamp'), evidence: tx('Evidence') },
  failureLink: tx('What went wrong first'),
} as const

export const COST = {
  /**
   * The headline is two sentences, so the ESTIMATE mark can sit right after the number:
   * "One robot: 535,510 won." [mark] "Every part is on the receipt."
   * "{total}" is replaced by the build estimate in won.
   */
  headline: tx('One robot: {total} won.'),
  headlineRest: tx('Every part is on the receipt.'),
  /** "{date}" is replaced by the day of the planning estimate */
  note: tx('That is our planning estimate of {date}, and it is being recounted: it counts some parts that are not on the robot and misses some that are.'),
  receiptLink: tx('Read the receipt'),
  moneyLink: tx('What it costs, what it replaces, what a station would pay'),
} as const

/**
 * The Field Test: the sonar search from the original site. It is a simulation and says
 * so: the real robot has no working sonar (the `sonar` claim in status.ts).
 */
export const FIELD = {
  headline: tx('Try the search yourself.'),
  /** the label every simulated thing carries */
  simulation: tx('Simulation'),
  intro: tx('This is a simulation of how a sonar search could work. The real robot has no working sonar yet.'),
  /** the stamp shown beside the intro comes from this claim */
  claimId: 'sonar',
  madeUp: tx('Every reading in this panel is made up by the simulation. None is a measurement.'),
  /**
   * The design decision behind the search (Eddie, Dec 5, 2026). It is a plan: its stamp is
   * the `two-sensors` claim. "Could" is the point: no sonar has worked yet, so neither
   * problem has been seen in a real reading.
   */
  why: tx('One sensor is not enough.'),
  plan: tx('A sonar echo alone could take debris for a person, and heat readings could change with the surroundings. So the plan is to read sonar and heat together, not one at a time.'),
  planClaimId: 'two-sensors',
  /** on a phone, the label on the clear patch of water the reader can tap */
  tap: tx('Tap the water to send a ping'),
  how: tx('Click anywhere in the water to send a ping. Switch the debris and the filter to see how clutter would hide a target.'),
  /** the name of the simulated readout panel (the old site called the unit DLX-0; that name is gone) */
  panel: tx('Simulated readout'),
  /** on the depth gauge: it shows where the page's camera is, nothing the robot measured */
  gauge: tx('Camera depth'),
  readMode: tx('The simulation needs the 3D scene. It is off in Read mode.'),
} as const
