import { tx } from '../../data/text'

/**
 * The small labels of the Team page that the data files do not have. Short and plain:
 * a label is never a claim, a number, a date or a name. Every other word on the page
 * comes from src/data.
 */
export const L = {
  /** before a link to a failure card on the Journey page */
  onJourney: tx('On Journey:'),
} as const
