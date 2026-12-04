import { tx, type Text } from './text'
import type { Source } from './problem'

/**
 * Team page content. First names only: no last names, school, ages or emails.
 * Since Dec 4, 2026 a member's photo may show their face, on this page only, and only a
 * real photo Eddie supplies; `photo: null` draws a "photo coming" slot.
 *
 * `owns` and `secondTry` are filled only from what the team has already said. Where a
 * member has not answered yet (docs/site-v2/fill-in.md), the field is null or short,
 * and the page draws nothing for it: never a placeholder sentence.
 */
export interface Member {
  id: string
  name: string
  role: Text
  /** what they own */
  owns: Text[]
  /** where their work shows up on the site; href is relative to the site root */
  shows: { label: Text; href: string }[]
  /** one thing that went wrong in their part, and what they changed */
  secondTry: { wrong: Text; changed: Text; failureId: string | null } | null
  /** the member's photo: public/photos/team/<id>.jpg */
  photo: { file: string; alt: Text } | null
}

export const TEAM = {
  headline: tx('Three students. One boat.'),
  intro: tx('We are building a flood-rescue scout boat for the Conrad Challenge and KSEF 2027.'),
  ownsLabel: tx('What I own'),
  showsLabel: tx('Where my work shows'),
  secondTryLabel: tx('My second try'),
  wentWrong: tx('What went wrong'),
  changed: tx('What I changed'),
  by: tx('By'),
  photoSlot: tx('Photo coming'),
} as const

export const MEMBERS: Member[] = [
  {
    id: 'eddie',
    name: 'Eddie',
    role: tx('Project lead. Design, build and electronics.'),
    owns: [tx('The hulls and the build'), tx('The thrusters'), tx('The wiring and the controller')],
    shows: [
      { label: tx('How it works'), href: '#how' },
      { label: tx('Every failure, on Journey'), href: 'journey/' },
      { label: tx('The receipt, on Materials'), href: 'materials/' },
    ],
    /* not filled: Eddie has not picked his second try yet (fill-in.md, Eddie 7) */
    secondTry: null,
    photo: null,
  },
  {
    id: 'minnie',
    name: 'Minnie',
    role: tx('Communications director and policy researcher.'),
    owns: [tx('Policy and adoption research'), tx('Communications')],
    shows: [{ label: tx('Who would buy it, and how a pilot would run'), href: 'team/#policy' }],
    secondTry: null,
    photo: null,
  },
  {
    id: 'luna',
    name: 'Luna',
    role: tx('Researcher and FVI (Flood Vulnerability Index) program developer.'),
    owns: [tx('The Flood Vulnerability Index program'), tx('Fire station interviews')],
    shows: [
      { label: tx('Where to search first'), href: 'team/#fvi' },
    ],
    secondTry: null,
    photo: null,
  },
]

/**
 * How we work: one real loop from this project (the heat camera), not a generic
 * diagram. Each step is a fact from the build records; a step has a date only when the
 * records give one.
 */
export const LOOP = {
  headline: tx('One loop, start to finish: the heat camera.'),
  failureId: 'heat-camera',
  steps: [
    { label: tx('We tried'), text: tx('Plugged the heat camera’s wires into socket holes on the controller board.'), date: null },
    { label: tx('It failed'), text: tx('The camera kept “disappearing” for days.'), date: null },
    { label: tx('We found why'), text: tx('The wires sat loosely in the socket holes and lost contact when moved.'), date: '2026-11-29' },
    { label: tx('We changed it'), text: tx('Direct wiring, code that retries, and the wires moved to screw terminals.'), date: null },
    { label: tx('Second try'), text: tx('The heat camera shows a live picture on the phone.'), date: null },
  ] as { label: Text; text: Text; date: string | null }[],
  /** the stamp for the last step comes from this claim in status.ts */
  resultClaimId: 'heat-camera',
} as const

/** Who we talked to, and what we changed because of it. Existing interview wording only. */
export const TALKED_TO = {
  headline: tx('A fire station visit is why the robot carries a float.'),
  changedLabel: tx('What we changed'),
  people: [
    {
      who: tx('Fire Department'),
      detail: tx('Incheon Headquarters + Jemulpo Fire Station'),
      toldBy: tx('What firefighters told us'),
      told: tx('A person who is drowning panics and pushes down with far more strength than normal. Your robot needs a float.'),
      changed: tx('We designed the Delphylax Pod, a float for the robot to leave beside a person.'),
      changedClaimId: 'pod-drop',
      link: { label: tx('See the Pod'), href: '#pod' },
    },
    {
      who: tx('Incheon Research Institute'),
      detail: tx('A researcher for the Climate Change Index'),
      toldBy: null,
      told: null,
      changed: null,
      changedClaimId: null,
      link: null,
    },
  ] as { who: Text; detail: Text; toldBy: Text | null; told: Text | null; changed: Text | null; changedClaimId: string | null; link: { label: Text; href: string } | null }[],
} as const

/** Luna's block. The stamp comes from the `fvi` claim in status.ts. */
export const FVI = {
  id: 'fvi',
  headline: tx('Where to search first: the Flood Vulnerability Index.'),
  by: 'Luna',
  claimId: 'fvi',
  what: tx('A Flood Vulnerability Index is a score that ranks places by how badly a flood would hurt the people who live there. Luna is developing the team’s FVI program.'),
  inputs: tx('Published indexes combine three kinds of information: exposure (how likely water is to reach a place), susceptibility (how easily the people and buildings there are harmed), and resilience (how well the place can cope and recover).'),
  use: tx('The program is meant to rank neighbourhoods by score. In a flood, the highest-scoring neighbourhoods would be searched first, so a single Delphylax goes where people are most at risk.'),
  source: { label: 'Balica, Wright & van der Meulen (2012), Natural Hazards 64: 73–105', href: 'https://doi.org/10.1007/s11069-012-0234-1' } as Source,
} as const

/** Minnie's block. The stamp comes from the `pilot` claim in status.ts. */
export const POLICY = {
  id: 'policy',
  headline: tx('Who would buy it, and how a pilot would run.'),
  by: 'Minnie',
  claimId: 'pilot',
  buyersLabel: tx('Who buys rescue equipment'),
  buyers: tx('In Korea, rescue equipment is bought by the metropolitan and provincial fire headquarters that run the 119 fire and rescue stations. They buy through the Public Procurement Service’s online shopping mall or by competitive bidding.'),
  source: { label: 'The Kyunghyang Shinmun (7 Oct 2026)', href: 'https://www.khan.co.kr/en/article/202610071558017' } as Source,
  pilotLabel: tx('What a pilot would look like'),
  pilot: [
    tx('Lend one Delphylax to a single fire station for a monsoon season.'),
    tx('Train the crew to launch, steer and recover it.'),
    tx('Log every launch: where it went, what it found, and what went wrong.'),
    tx('Review the log with the station and decide together whether it has earned a place on the truck.'),
  ],
} as const
