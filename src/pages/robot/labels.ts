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

  proof: {
    /** above the six tallies: they count the rows of the board, nothing else on the page; "{n}" is the number of rows */
    tally: tx('The {n} rows, by stamp'),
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
