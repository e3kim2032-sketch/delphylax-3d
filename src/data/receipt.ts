import { tx } from './text'

/** The Materials page: the robot's parts, what each does, and what we paid (Dec 8, 2026). */
export const RECEIPT = {
  headline: tx('The receipt.'),
  intro: tx('Every part of the robot, what it does, and what we paid.'),
  marksLabel: tx('How our prices are marked'),
  noPrice: tx('no price yet'),
  currency: tx('Prices are in Korean won.'),
  lineTotal: tx('Each price is for the whole line, not for one piece.'),
  toTotals: tx('Skip to the total'),
  noReceipts: tx('Every price is what we paid. The shop receipts are not on file.'),
  partsHeadline: tx('Parts'),
  printedHeadline: tx('Printed parts'),
  totals: {
    robot: tx('What one robot costs.'),
    parts: tx('Bought parts'),
    printing: tx('3D printing'),
    rate: tx('Dollar figures use {rate} won to 1 US dollar.'),
    paid: tx('What we paid for these parts.'),
    paidTotal: tx('The parts on this list'),
    paidNoPrice: tx('{n} lines say “{label}” and are not in the sum.'),
  },
  foot: {
    lead: tx('See also:'),
    costNotes: tx('our cost notes'),
  },
} as const
