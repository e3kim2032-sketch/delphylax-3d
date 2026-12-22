import { tx, type Text } from './text'

/**
 * Robot page copy. Since Dec 8, 2026 (Eddie) the site tells the journey and is not a
 * progress report: each feature is described as what the robot is designed to do, with no
 * stamps and no dates, and what is not built is in What's next. Facts: DECISIONS.md.
 */

export const HERO = {
  headline: tx('Delphylax'),
  sentence: tx('Delphylax is a 94 cm robot boat designed to find people in flooded streets and leave them a float.'),
  picture: {
    file: 'boat.webp',
    /* the robot's own 3D model (Dec 22, 2026), seen from astern; it was a coral drawing of the plan before */
    alt: tx('3D model of the Delphylax robot: two white pipe hulls, a black deck, a white cabin with a fin and a LiDAR on top, and the white dolphin-shaped Pod hanging at the back with a blue pool noodle on its tail.'),
    kind: 'model' as 'model' | 'photo',
    width: 1600,
    height: 853,
    caption: tx('3D model, not a photo'),
  },
  dimensions: { length: tx('940 mm, nose to tail'), width: tx('534 mm wide') },
  titleblock: {
    drawing: tx('Drawing'),
    drawingValue: tx('Delphylax'),
    shown: tx('Shown'),
    width: tx('Width'),
    widthValue: tx('534 mm'),
  },
  journeyLink: tx('How the design got here'),
} as const

export interface HowPart {
  id: string
  /** the numbered pin on the 3D model that this card rings, if there is one */
  pin: string | null
  /** where on the robot, for a pin that sits in more than one place (the sensors: on top, at the front, the two sonars) */
  spot?: 'top' | 'front' | 'heat' | 'sonar'
  name: Text
  does: Text
}

/** "How it works": one short card per feature, in plain words (Eddie's brief, Dec 8, 2026). */
export const HOW = {
  headline: tx('How it works.'),
  takeApart: tx('Take it apart'),
  putBack: tx('Put it back'),
  lightsOn: tx('Searchlights on'),
  lightsOff: tx('Searchlights off'),
  pinLabel: tx('Pin {n} on the model'),
  /* said plainly (Eddie, Dec 15, 2026: no doubting); it was "a drawing of the plan. Where it and this list disagree, the list is right." */
  modelNote: tx('The 3D model shows the design.'),
  parts: [
    { id: 'hulls', pin: 'hulls', name: tx('Hulls and thrusters'), does: tx('It floats on two PVC pipe hulls, driven by two brushless underwater thrusters. Running one faster than the other turns it.') },
    { id: 'heat-camera', pin: 'sensors', spot: 'heat', name: tx('Heat camera'), does: tx('Spots a warm body on the surface of the water and shows it on the phone. It cannot see under water.') },
    { id: 'sonar', pin: 'sensors', spot: 'sonar', name: tx('Sonar'), does: tx('Two sonar sensors under the water: one measures the depth under the robot, one looks ahead.') },
    { id: 'lidar', pin: 'sensors', spot: 'top', name: tx('LiDAR'), does: tx('A laser scanner that sees obstacles all around, above the water.') },
    { id: 'camera', pin: 'sensors', spot: 'front', name: tx('Camera'), does: tx('Sends live video to the operator’s phone.') },
    { id: 'pod', pin: 'pod', name: tx('The Pod'), does: tx('A glowing float at the back of the robot, released next to a person. See the next chapter.') },
    { id: 'app', pin: 'box', name: tx('Operator App'), does: tx('Live video, sensor readings, a map and manual control, over the robot’s own WiFi. No internet or router needed.') },
  ] as HowPart[],
} as const

/**
 * The Pod. The interview wording is the team's existing wording, kept as it is (Eddie,
 * Dec 8, 2026: keep the existing quote). Where it rides and how it is released are Eddie's
 * words of Dec 8, 2026.
 */
export const POD = {
  headline: tx('A float the robot can leave behind.'),
  toldBy: tx('What firefighters told us'),
  told: tx('A person who is drowning panics and pushes down with far more strength than normal. Your robot needs a float.'),
  soWeDesigned: tx('So we designed the Delphylax Pod'),
  plan: [
    tx('A dolphin-shaped float that rides at the back of the robot.'),
    tx('A servo and a string release it next to a person.'),
    tx('It glows when it touches water, so rescuers can see it from far away.'),
    tx('The robot backs away, so the person holds the float and not the robot.'),
  ],
  real: tx('The Pod is 372 mm long, with a dorsal fin, a tail and raised DELPHYLAX lettering.'),
  /** the drop on screen has not been seen for real, so it says what it is */
  animation: tx('Animation, not a real drop.'),
  modelCaption: tx('The Pod’s own CAD model'),
  replay: tx('Replay the drop'),
  picture: { file: 'pod.webp', width: 1131, height: 666, alt: tx('The Delphylax Pod: a chunky white dolphin-shaped float with a dorsal fin, a tail and raised DELPHYLAX lettering.') },
} as const

/** What's next: what is not built yet, as one short list with no dates (Eddie's brief, Dec 8, 2026). */
export const NEXT = {
  headline: tx('What’s next.'),
  items: [
    { name: tx('Autopilot'), text: tx('The robot drives a search path on its own.') },
    { name: tx('Long-range link'), text: tx('Control from farther away than WiFi reaches.') },
    { name: tx('Voice'), text: tx('The operator talks to the person through the robot.') },
    { name: tx('Sonar and heat, read together'), text: tx('So debris is not mistaken for a person.') },
  ],
  journeyLink: tx('How the design got here'),
} as const
