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
} as const
