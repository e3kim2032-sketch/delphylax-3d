import { tx } from './text'

/** Journey page copy. Counts and dates are filled in from derive.ts, never typed. */
export const JOURNEY = {
  /** under the counter */
  sub: tx('Every version of the robot, oldest first, and everything that broke.'),
  /** "{fixed}" and "{replaced}" are replaced by the counts from fixedSplit() */
  fixedNote: tx('“Fixed” in that count means {fixed} failures stamped Fixed and {replaced} stamped Replaced.'),
  /** how a failure's day is printed: an exact day, "by" a day, or not recorded */
  noDate: tx('Date not recorded'),
  /** "{date}" is the latest day it could have happened */
  byDate: tx('by {date}'),
  /** the words under the four numbers of the counter */
  counter: { broke: tx('things broke'), fixed: tx('fixed'), dropped: tx('dropped'), open: tx('still open') },
  dial: {
    headline: tx('Pick a day.'),
    /** the name of the slider, for screen readers */
    slider: tx('Day of the build'),
    /** "{n}" of "{of}": only failures with a day in our build records are on the dial */
    happened: tx('{n} of {of} dated failures had happened'),
    /** shown on a day our records place no version on */
    between: tx('No version in our records on this day'),
    /** shown while more than one version was being worked on */
    alive: tx('In our records for this day'),
    /** "{n}" is how many failures have no day in the records */
    leftOut: tx('{n} failures have no date in our records. They are not on the dial.'),
    /** what the two kinds of tick on the dial mean */
    tickExact: tx('happened that day'),
    tickBy: tx('happened by that day'),
    today: tx('Jump to today'),
  },
  /** the 3D boat beside the failure list */
  stage: {
    label: tx('Where it happened'),
    /** shown when the chosen failure has no part on the boat to point at */
    none: tx('Nothing on the boat to point at'),
    noneWhy: tx('The 3D model has no part to ring for this one: it was an earlier robot, an order that never came, or a part the model does not draw.'),
    hint: tx('Pick a failure to see where it happened.'),
    drag: tx('Drag to turn the boat'),
    readMode: tx('The 3D boat is off in Read mode. The part is named here.'),
  },
  timelineHeadline: tx('Every version, oldest first.'),
  endedBy: tx('What ended it'),
  photoSlot: tx('Photo coming'),
  /** "{name}" is replaced by the version's name */
  brokeOn: tx('Everything that broke on {name}'),
  datedHeading: tx('With a recorded date, oldest first'),
  undatedHeading: tx('Date not recorded'),
  undatedNote: tx('Our notes do not give a day for these, so they are in no particular order.'),
  lines: { tried: tx('What we tried'), happened: tx('What happened'), fix: tx('The fix'), rule: tx('The rule we follow now') },
  legend: { headline: tx('What the stamps mean'), stamps: tx('How a failure ended'), causes: tx('What caused it') },
} as const
