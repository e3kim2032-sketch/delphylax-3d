import { tx, type Text } from './text'

/**
 * Site-wide facts: the date the facts were last checked, the team, and the pages.
 * Source: docs/site-v2/BRIEF.md section 8 ("Facts as of Nov 30, 2026").
 */
export const SITE = {
  name: 'Delphylax',
  /** the date every stamp and number on the site was last checked against the build records */
  asOf: '2026-11-30',
  kind: tx('Flood-rescue scout boat'),
  /**
   * What the name means (Eddie, Dec 5, 2026: "Delphylax means dolphin guardian in Latin or
   * Greek"). It is Greek, both halves: delphis, a dolphin, and phylax, a guardian.
   */
  meaning: tx('Dolphin guardian'),
  meaningFrom: tx('From the Greek delphis, dolphin, and phylax, guardian.'),
  team: ['Eddie', 'Minnie', 'Luna'] as const,
  competitions: ['Conrad Challenge', 'KSEF 2027'] as const,
  /** Eddie, Dec 1, 2026: the credit reads "Built by Eddie". The team of three is still named, as the team. */
  footer: tx('Built by Eddie. A project by Eddie, Minnie and Luna for the Conrad Challenge and KSEF 2027.'),
  /** "{date}" is replaced by `asOf` */
  footerAsOf: tx('Facts as of {date}. Every proof stamp is dated: on the stamp, or once for its group.'),
  /** the chip in the Robot hero that says who built it */
  builtBy: tx('Built by Eddie'),
  /** the chip in the header: "Facts as of Nov 30, 2026" */
  factsAsOf: tx('Facts as of'),
  /** words the shared frame needs */
  ui: {
    skip: tx('Skip to content'),
    pages: tx('Pages'),
    brand: tx('Delphylax, the Robot page'),
    source: tx('Source'),
    sources: tx('Sources'),
    newTab: tx('opens in a new tab'),
    menu: tx('Menu'),
    /** on the banner the knight at the window's edge holds: it is the way to the other pages (not a fact) */
    guide: tx('Where to?'),
    close: tx('Close'),
    more: tx('Read more'),
    less: tx('Show less'),
  },
} as const

export type PageId = 'robot' | 'journey' | 'materials' | 'team' | 'simulator'

/** The pages, in the menu's order. `path` is relative to the site root. */
export const TABS: { id: PageId; label: Text; path: string }[] = [
  { id: 'robot', label: tx('Robot'), path: '' },
  { id: 'journey', label: tx('Journey'), path: 'journey/' },
  { id: 'materials', label: tx('Materials'), path: 'materials/' },
  { id: 'team', label: tx('Team'), path: 'team/' },
  { id: 'simulator', label: tx('Simulator'), path: 'simulator/' },
]

/**
 * The engineering test simulator (simulator/, engine in src/sim/). Its figure in the menu is
 * the number of experiments; tools/check/sim.mjs checks it against src/sim/experiments.ts.
 * Every result in it is synthetic: the robot has not been in the water.
 */
export const SIMULATOR = {
  experiments: 15,
  line: tx('experiments on a computer model of the boat, from a weak WiFi link to a strong current. Synthetic simulation, not physically verified: the robot has not been in the water.'),
}
