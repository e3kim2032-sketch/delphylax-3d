import { tx, type Text } from './text'
import type { Source } from './problem'

/**
 * Team page content. First names only: no last names, school, ages or emails.
 *
 * The page is the three of us and nothing else (Eddie, Dec 15, 2026, after
 * wifind.tech/our-team: "just a super simple one, don't show my entire journey"): a photo,
 * the name and the role. Each member's photo is a real photo Eddie supplies, of that
 * member, in public/photos/team/ (Eddie, Dec 15, 2026: this replaces the Dec 8 "no faces"
 * rule for this page). Until it comes, `photo: null` draws the first letter in a circle.
 *
 * `owns`, `shows` and `secondTry`, and the blocks under the members (the loop, who we
 * talked to, the index, the pilot), are not on the page any more. They stay here as the
 * team's own record.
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
  /** the member's photo, in public/photos/team/, square; null draws the first letter in a circle */
  photo: { file: string; alt: Text; size: number } | null
}

export const TEAM = {
  headline: tx('Three students. One boat.'),
  intro: tx('We are three students. Delphylax is our flood-rescue scout boat for the Conrad Challenge and KSEF 2027.'),
  ownsLabel: tx('What I own'),
  showsLabel: tx('Where my work shows'),
  secondTryLabel: tx('My second try'),
  wentWrong: tx('What went wrong'),
  changed: tx('What I changed'),
  by: tx('By'),
} as const

export const MEMBERS: Member[] = [
  {
    id: 'eddie',
    name: 'Eddie',
    /* roles: Eddie, Dec 15, 2026 */
    role: tx('Project lead and builder'),
    owns: [tx('The hulls and the build'), tx('The thrusters'), tx('The wiring and the controller')],
    shows: [
      { label: tx('How it works'), href: '#how' },
      { label: tx('How the design got here, on Journey'), href: 'journey/' },
      { label: tx('The parts, on Materials'), href: 'materials/' },
    ],
    /* not filled: Eddie has not picked his second try yet (fill-in.md, Eddie 7) */
    secondTry: null,
    /* Eddie's own photo (Dec 15, 2026), cropped to him: no one else in the street and no shop sign */
    photo: { file: 'eddie.webp', alt: tx('Eddie, smiling, on a city street at night'), size: 276 },
  },
  {
    id: 'minnie',
    name: 'Minnie',
    role: tx('Policy researcher'),
    owns: [tx('Policy and adoption research'), tx('Communications')],
    shows: [{ label: tx('Who would buy it, and how a pilot would run'), href: 'team/#policy' }],
    secondTry: null,
    /* Minnie's photo, from Eddie (Dec 24, 2026): the square inside its white border, in sRGB with
       no hidden data. It is 172 px, its own size, and is not enlarged. */
    photo: { file: 'minnie.webp', alt: tx('Minnie, against a plain blue background'), size: 172 },
  },
  {
    id: 'luna',
    name: 'Luna',
    role: tx('Communication director and writer'),
    owns: [tx('The Flood Vulnerability Index program'), tx('Fire station interviews')],
    shows: [
      { label: tx('Where to search first'), href: 'team/#fvi' },
    ],
    secondTry: null,
    /* Luna's photo, from Eddie (Dec 15, 2026), cropped to her face and hand: no sweatshirt
       lettering, no phone or wristband, and no reflection of anyone in the glass */
    photo: { file: 'luna.webp', alt: tx('Luna, making a peace sign, above a city skyline'), size: 260 },
  },
]

/**
 * How we work: one real loop from this project (the heat camera), not a generic
 * diagram. Each step is a fact from the build records. The page shows no dates.
 */
export const LOOP = {
  headline: tx('One loop, start to finish: the heat camera.'),
  /** the failure record this loop comes from (failures.ts); the page shows its cause tag */
  failureId: 'heat-camera',
  steps: [
    { label: tx('We tried'), text: tx('Plugged the heat camera’s wires into socket holes on the controller board.') },
    { label: tx('It failed'), text: tx('The camera kept “disappearing” for days.') },
    { label: tx('We found why'), text: tx('The wires sat loosely in the socket holes and lost contact when moved.') },
    { label: tx('We changed it'), text: tx('Direct wiring, code that retries, and the wires moved to screw terminals.') },
    { label: tx('Second try'), text: tx('The heat camera shows a live picture on the phone.') },
  ] as { label: Text; text: Text }[],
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
      link: { label: tx('See the Pod'), href: '#pod' },
    },
    {
      who: tx('Incheon Research Institute'),
      detail: tx('A researcher for the Climate Change Index'),
      toldBy: null,
      told: null,
      changed: null,
      link: null,
    },
  ] as { who: Text; detail: Text; toldBy: Text | null; told: Text | null; changed: Text | null; link: { label: Text; href: string } | null }[],
} as const

/** Luna's block. */
export const FVI = {
  id: 'fvi',
  headline: tx('Where to search first: the Flood Vulnerability Index.'),
  by: 'Luna',
  what: tx('A Flood Vulnerability Index is a score that ranks places by how badly a flood would hurt the people who live there. Luna leads the team’s FVI program.'),
  inputs: tx('Published indexes combine three kinds of information: exposure (how likely water is to reach a place), susceptibility (how easily the people and buildings there are harmed), and resilience (how well the place can cope and recover).'),
  use: tx('The program is designed to rank neighbourhoods by score. In a flood, the highest-scoring neighbourhoods would be searched first, so a single Delphylax goes where people are most at risk.'),
  source: { label: 'Balica, Wright & van der Meulen (2012), Natural Hazards 64: 73–105', href: 'https://doi.org/10.1007/s11069-012-0234-1' } as Source,
} as const

/** Minnie's block. The pilot is a proposal; its heading says so. */
export const POLICY = {
  id: 'policy',
  headline: tx('Who would buy it, and how a pilot would run.'),
  by: 'Minnie',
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
