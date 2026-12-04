import { tx } from '../../data/text'

/**
 * Small labels the Journey page needs and the data files do not have. A label is never a
 * fact, a number, a date or a name: "{date}" is always filled in from the build records.
 */
export const LABELS = {
  /** for screen readers, on a dimmed version or failure card that comes after the day picked on the dial */
  fromDay: tx('On the dial from {date}'),
  /** the two ends of the dial, for screen readers */
  dialStart: tx('First day of the dial'),
  dialEnd: tx('Last day of the dial'),
  /** the key under the dial */
  key: tx('Each mark is one failure'),
  /** what a card's title button does, for screen readers: "{title}" is the failure's title */
  choose: tx('{title}. Show where it happened on the boat.'),
  /** the small button on a phone card, before the part's name */
  showPart: tx('Show on the boat'),
  /** on a phone, in the boat's panel: back to the row of the failure that was chosen */
  backToCard: tx('Back to the failure'),
  /** the switch between the two 3D models on the stage */
  models: tx('Which 3D model to show'),
  modelBoat: tx('The boat'),
  modelPod: tx('The Pod'),
  /** under a version's own 3D model; "{name}" is the version */
  cadCaption: tx('{name}, from its CAD file'),
  /** under one of the printed parts on the stage (its name is the stage's heading) */
  partCaption: tx('From its CAD file. {set}, {dates}.'),
  /** how to turn a model that is not the boat */
  dragModel: tx('Drag to turn it'),
  /** the section that lists the part files; "{n}" is how many there are */
  partsHead: tx('The parts, from their CAD files'),
  partsLead: tx('{n} part files. Pick one to turn it around.'),
  partsLeadRead: tx('{n} part files.'),
  partsWhere: tx('Each is the part as it was drawn. Whether it is on the robot today is on the Materials page.'),
  /** beside a part that has a failure story */
  partStory: tx('What went wrong'),
  /** on a failure whose part has a CAD file */
  partIn3d: tx('See the part in 3D'),
  /** on a version that has a CAD file: puts it on the 3D stage */
  seeIn3d: tx('See it in 3D'),
} as const
