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
  noReceipts: tx('This page works like a receipt, but every one of our own prices on it is still an estimate. We have not filed a shop receipt yet.'),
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
    recounting: tx('This is our planning estimate of {date}. It is being recounted: it counts some parts that are not on the robot and misses some that are.'),
    soFar: tx('Lines marked “On the robot” so far'),
    soFarLines: tx('Lines counted'),
    soFarNoPrice: tx('Of those, with no price yet'),
    learn: tx('What it cost us to learn.'),
    /** "{n}" is replaced by the number of receipt lines */
    learnCount: tx('{n} lines on this receipt'),
    learnWhy: tx('These are the dead, wrong and replaced parts. We show a count, not money, because our prices are still estimates.'),
  },
  foot: {
    lead: tx('See also:'),
    /** "{day}" is replaced by the day of the planning estimate */
    costNotes: tx('the {day} planning estimate'),
  },
} as const
