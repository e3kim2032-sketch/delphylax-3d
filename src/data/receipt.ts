import { tx } from './text'

/** Materials page copy. Counts, prices and dates are filled in from derive.ts, never typed. */
export const RECEIPT = {
  headline: tx('The receipt.'),
  intro: tx('The parts on our list, what each one does, and where it is now.'),
  /** "{date}" is replaced by the facts date */
  asOf: tx('As of {date}'),
  marksLabel: tx('How our prices are marked'),
  noPrice: tx('no price yet'),
  currency: tx('Prices are in Korean won.'),
  /** so "2 × Underwater thruster 100,000" is not read as the price of one */
  lineTotal: tx('Each price is for the whole line, not for one piece.'),
  /** the jump from the top of the page to the totals */
  toTotals: tx('Skip to the total'),
  /** Eddie, Dec 5, 2026: the amounts are exactly what he paid. The shop receipts are not on file. */
  noReceipts: tx('Every price on a line is the amount we paid: Eddie confirmed them on Dec 5, 2026. The shop receipts themselves are not on file yet.'),
  all: tx('All'),
  partsHeadline: tx('Parts'),
  printedHeadline: tx('Printed parts'),
  columns: { part: tx('Part'), plate: tx('Plate'), printedParts: tx('Parts'), does: tx('What it does'), price: tx('Price'), status: tx('Where it is now'), note: tx('Note'), failure: tx('Failure story') },
  totals: {
    robot: tx('What one robot costs.'),
    /** the two parts of the planning estimate; the page prints "a + b = total" */
    parts: tx('Bought parts'),
    printing: tx('3D printing'),
    /** "{rate}" is replaced by the won-per-dollar rate used for every dollar figure */
    rate: tx('Dollar figures use {rate} won to 1 US dollar.'),
    /** "{date}" is replaced by the day of the planning estimate */
    recounting: tx('The two amounts above are what we paid for the lines on this receipt. As the cost of one robot the total is still an estimate, first added up on {date}, and it is being recounted: it counts some parts that are not on the robot and misses some that are.'),
    soFar: tx('Lines marked “On the robot” so far'),
    soFarLines: tx('Lines counted'),
    soFarNoPrice: tx('Of those, with no price yet'),
    learn: tx('What it cost us to learn.'),
    /** "{n}" is replaced by the number of receipt lines */
    learnCount: tx('{n} lines on this receipt'),
    learnWhy: tx('These are the dead, wrong and replaced parts. We show a count, not money, because some of them have no price yet.'),
  },
  foot: {
    lead: tx('See also:'),
    /** "{day}" is replaced by the day of the planning estimate */
    costNotes: tx('the {day} planning estimate'),
  },
} as const
