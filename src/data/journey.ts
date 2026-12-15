import { tx, type Text } from './text'
import { PROBLEM, type Source } from './problem'
import { HERO } from './robot'
import { VERSIONS } from './versions'

/**
 * The Journey page: how the design got here, as four chapters (Eddie's brief, Dec 8,
 * 2026): a timeline, not a log. Each chapter has one picture, two or three sentences and
 * one "What we learned" line. Failures show only as those lessons; the full records stay
 * in failures.ts and versions.ts and are not on the page. Facts: DECISIONS.md.
 */

/** a chapter's one picture: a real photo, our own concept picture, the 3D model's render, or a sourced figure */
export type ChapterPicture =
  | { kind: 'image'; file: string; alt: Text; caption: Text; width?: number; height?: number }
  | { kind: 'figure'; value: string; label: Text; sources: Source[] }

export interface Chapter {
  id: string
  name: Text
  picture: ChapterPicture
  text: Text
  learned: Text
}

const picture = (versionId: string, caption?: Text): ChapterPicture => {
  const p = VERSIONS.find((v) => v.id === versionId)?.picture
  const said = caption ?? p?.caption
  if (!p || !said) throw new Error(`No picture or caption for ${versionId}`)
  return { kind: 'image', file: p.file, alt: p.alt, caption: said }
}

const osong = PROBLEM.stats[2]

export const JOURNEY = {
  headline: tx('How the design got here.'),
  sub: tx('Four chapters, oldest first.'),
  /** the menu's line beside the number of chapters */
  menu: tx('Four chapters, from the problem to Delphylax.'),
  learned: tx('What we learned'),
  chapters: [
    {
      id: 'problem',
      name: tx('The problem'),
      picture: { kind: 'figure', value: osong.value, label: osong.label, sources: osong.sources },
      text: tx('Flash floods hit Korea’s cities: Seoul in August 2022, and the Osong underpass in July 2023, where 14 people died. Rescuers could not see into the muddy, dark water.'),
      learned: tx('Rescuers need to see what is in the water before they go in.'),
    },
    {
      id: 'floodscout',
      name: tx('Floodscout'),
      picture: picture('floodscout-v4'),
      text: tx('Our first robot was a small 3D-printed scout. It began with wheel-legs, to drive on land and paddle in water, then moved to twin propellers. It passed a leak test, and its phone app and live camera worked, but it was too weak for real flood water.'),
      learned: tx('Watertight is not enough. It needs power for real currents, and fewer custom parts.'),
    },
    {
      id: 'mudsight',
      name: tx('Mudsight'),
      picture: picture('mudsight', tx('Our concept picture, not a photo.')),
      text: tx('We started again with a catamaran on two PVC pipe hulls, and added brushless underwater thrusters.'),
      learned: tx('A brushless thruster’s whole body spins, so it is held by its base, not clamped around.'),
    },
    {
      id: 'delphylax',
      name: tx('Delphylax'),
      picture: { kind: 'image', file: HERO.picture.file, alt: HERO.picture.alt, caption: HERO.picture.caption, width: HERO.picture.width, height: HERO.picture.height },
      text: tx('We renamed it Delphylax, the dolphin guardian, and added a heat camera, sonar, LiDAR, a sealed electronics box and the rescue Pod.'),
      learned: tx('Take the battery out before touching any wire, and hold every wire in a screw terminal.'),
    },
  ] as Chapter[],
  stage: {
    title: tx('The design in 3D'),
    drag: tx('Drag to turn the boat'),
    readMode: tx('The 3D model is off in Read mode.'),
  },
} as const
