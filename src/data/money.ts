import { tx, type Text } from './text'
import type { Source } from './problem'

/**
 * The money block (Materials page, #money): what it costs, what it replaces, what a
 * station would pay. DECISIONS.md decision 1 and 2.
 *
 * Marks on numbers: our own numbers are ESTIMATE or RECEIPT and nothing else. A number
 * someone else published is marked "published price" with its year and source link,
 * never "estimate". The build cost itself is not typed here: pages take it from
 * `buildCost()` in derive.ts.
 */
export const MONEY = {
  headline: tx('What it costs, what it replaces, what a station would pay.'),
  /** printed under the headline; "{date}" is replaced by the day of the planning estimate */
  basis: tx('Every figure of ours in this block is worked out from our cost estimate.'),

  /* ---- 1. cost comparison ---- */
  compare: {
    label: tx('Cost'),
    /** "{n}" is replaced by the computed ratio */
    ratio: tx('Our estimate is 1/{n} of that price.'),
    ours: tx('One Delphylax, parts and printing'),
    /** EMILY's price is a published figure, not our estimate */
    emily: {
      name: tx('EMILY, a robotic lifeguard'),
      usd: 10000,
      mark: tx('published price, 2016'),
      source: { label: 'Military.com, 2016', href: 'https://www.military.com/daily-news/2016/05/18/meet-the-us-navys-robotic-lifeguard-named-emily.html' } as Source,
    },
    caveat: tx('EMILY is a finished product, used by navies and lifeguards. This compares price, not ability.'),
  },

  /* ---- 2. competitor comparison, in words (no scores) ---- */
  rivals: {
    label: tx('What else exists'),
    columns: { name: tx('Robot'), what: tx('What it is'), cost: tx('What it costs') },
    rows: [
      {
        id: 'delphylax',
        name: tx('Delphylax'),
        what: tx('A flood-rescue scout boat that finds people and leaves them a float.'),
        /** the page prints the build cost here, marked ESTIMATE */
        cost: null,
        source: null,
      },
      {
        id: 'emily',
        name: tx('EMILY, a robotic lifeguard'),
        what: tx('A finished product, used by navies and lifeguards.'),
        /** the page prints `compare.emily` here: its price, its "published price" mark and its source */
        cost: null,
        source: null,
      },
      {
        id: 'rov',
        name: tx('Tethered ROV'),
        what: tx('A finished underwater robot on a cable, run by an operator, for example Blueye or Deep Trekker.'),
        cost: tx('Price not sourced here.'),
        source: null,
      },
    ] as { id: string; name: Text; what: Text; cost: Text | null; source: Source | null }[],
  },

  /* ---- 3. revenue estimates: each is a share of the build cost ---- */
  revenue: {
    label: tx('What a station would pay'),
    /* each price already carries its own Estimate mark, so the note does not say it again (Dec 15, 2026) */
    note: tx('Three ideas, each worked out from the build cost.'),
    items: [
      {
        id: 'sale',
        title: tx('Sell boats to fire stations'),
        /** price = multiple × build cost */
        multiple: 2,
        unit: tx('per boat'),
        basis: tx('2 × the build cost, to cover assembly, testing and spares.'),
        body: tx('One boat per rescue truck, bought by the fire headquarters that equips the station.'),
      },
      {
        id: 'service',
        title: tx('Yearly parts and service plan'),
        multiple: 0.2,
        unit: tx('a year per boat'),
        basis: tx('20% of the build cost each year.'),
        body: tx('Wear parts, and a check before each monsoon season.'),
      },
      {
        id: 'training',
        title: tx('Operator training'),
        multiple: 0.5,
        unit: tx('per station'),
        basis: tx('50% of the build cost for one session.'),
        body: tx('A hands-on session so a crew can launch, steer and recover the boat.'),
      },
    ] as { id: string; title: Text; multiple: number; unit: Text; basis: Text; body: Text }[],
  },

  /* ---- the SDGs: one short line ---- */
  sdgs: {
    lead: tx('It fits three UN Sustainable Development Goal targets:'),
    targets: [
      { label: 'SDG 11, target 11.5', href: 'https://sdgs.un.org/goals/goal11#targets_and_indicators' },
      { label: 'SDG 13, target 13.1', href: 'https://sdgs.un.org/goals/goal13#targets_and_indicators' },
      { label: 'SDG 9, target 9.1', href: 'https://sdgs.un.org/goals/goal9#targets_and_indicators' },
    ] as Source[],
  },
} as const
