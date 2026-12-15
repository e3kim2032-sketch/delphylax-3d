import { tx } from '../../data/text'

/**
 * Small labels the Robot page needs and the data files do not have: column headings,
 * and the names of controls. A label is never a fact, a number, a date or a name.
 */
export const LABELS = {
  /**
   * Which words of a section headline are printed in coral. These are not text of their
   * own: a phrase is only coloured when the headline in the data file contains it.
   */
  accent: {
    problem: 'hides',
    pod: 'leave behind.',
  },

  /** "How it works": the headings above the list */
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
    chapters: tx('Chapters of the film'),
    scrub: tx('Scroll to move through the film'),
  },

  how: {
    /** the film's counter: "03 of 07" */
    of: tx('of'),
    /** the line that opens the full parts list under the film; "{n}" is the number of parts */
    all: tx('See all {n} as a list'),
  },

  pod: {
    /** the control before the first drop; after it the label is POD.replay */
    drop: tx('Drop the Pod'),
  },

} as const
