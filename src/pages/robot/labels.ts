import { tx } from '../../data/text'

/**
 * Small labels the Robot page needs and the data files do not have: column headings,
 * the names of controls, and the names of the simulation's readouts. A label is never a
 * fact, a number, a date or a name.
 */
export const LABELS = {
  /**
   * Which words of a section headline are printed in coral. These are not text of their
   * own: a phrase is only coloured when the headline in the data file contains it.
   */
  accent: {
    problem: 'hides',
    pod: 'leave behind.',
    field: 'search',
  },

  /** "How it works": the two headings above the parts list (the third is HOW.proofLabel) */
  part: tx('Part'),
  does: tx('What it does'),

  /** the words of the film's player; none is a fact */
  film: {
    rain: tx('Rain'),
    play: tx('Play'),
    pause: tx('Pause'),
    paused: tx('Paused'),
    soundOn: tx('Sound on'),
    soundOff: tx('Sound off'),
    /** sound is on, but a browser keeps it silent until the reader's first click, tap or key press */
    soundWaitClick: tx('Click anywhere for sound'),
    soundWaitTap: tx('Tap anywhere for sound'),
    withSound: tx('Play with sound'),
    again: tx('Watch again'),
    rows: tx('See every row and its evidence'),
    close: tx('Close'),
    chapters: tx('Chapters of the film'),
    scrub: tx('Scroll to move through the film'),
  },

  how: {
    /** the film's counter: "03 of 13" */
    of: tx('of'),
    /** the line that opens the full parts list under the film; "{n}" is the number of parts */
    all: tx('See all {n} parts as a list'),
  },

  proof: {
    /** above the six tallies: they count the rows of the board, nothing else on the page; "{n}" is the number of rows */
    tally: tx('The {n} rows, by stamp'),
    /** the line that opens the rows; "{n}" is the number of rows */
    open: tx('See all {n} rows and their evidence'),
  },

  pod: {
    /** the control before the first drop; after it the label is POD.replay */
    drop: tx('Drop the Pod'),
  },

  /** the Field Test's controls and the names of its made-up readouts */
  field: {
    controls: tx('Controls'),
    debris: tx('Debris'),
    debrisLow: tx('Light'),
    debrisHigh: tx('Heavy'),
    filter: tx('Filter'),
    on: tx('On'),
    off: tx('Off'),
    ping: tx('Send a ping'),
    rehide: tx('Hide the target somewhere new'),
    target: tx('Target'),
    locked: tx('Locked'),
    searching: tx('Searching'),
    echo: tx('Echo return'),
    range: tx('Range'),
    confidence: tx('Confidence'),
    lights: tx('Lights'),
  },
} as const
