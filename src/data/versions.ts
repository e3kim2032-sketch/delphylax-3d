import { tx, type Text } from './text'

/**
 * Every version, oldest first. Source: docs/site-v2/BRIEF.md section 8.
 * V3, V5 and V6 have no notes and are not listed.
 *
 * `picture` is null until Eddie supplies a real photo or CAD file
 * (public/photos/versions/<id>.jpg). A null picture draws a "photo coming" slot.
 * Never draw or model a version from a description.
 */
export interface Version {
  id: string
  name: Text
  /** ISO dates for the build dial; null when the notes give no exact date */
  from: string | null
  to: string | null
  /** the dates as the reader sees them */
  dateLabel: Text
  /** what it was */
  was: Text
  /** what ended it; null when the notes do not say */
  endedBy: Text | null
  kind: 'built' | 'idea' | 'current' | null
  picture: { file: string; alt: Text; kind: 'photo' | 'cad' } | null
}

export const VERSIONS: Version[] = [
  {
    id: 'floodscout-v1',
    name: tx('Floodscout V1'),
    from: null,
    to: null,
    dateLabel: tx('October 2026'),
    was: tx('A blocky catamaran concept.'),
    endedBy: null,
    kind: null,
    picture: null,
  },
  {
    id: 'floodscout-v2',
    name: tx('Floodscout V2'),
    from: null,
    to: null,
    dateLabel: tx('Date not recorded'),
    was: tx('A fully 3D-printed single hull with four wheel-legs, to drive on land and paddle in water.'),
    endedBy: null,
    kind: 'built',
    picture: null,
  },
  {
    id: 'floodscout-v4',
    name: tx('Floodscout V4'),
    from: '2026-10-19',
    to: '2026-10-19',
    dateLabel: tx('Around Oct 19, 2026'),
    was: tx('A printed hull with wheel-legs and small motors, with one coat of epoxy.'),
    endedBy: null,
    kind: 'built',
    picture: null,
  },
  {
    id: 'floodscout-v7',
    name: tx('Floodscout V7'),
    from: '2026-10-20',
    to: '2026-10-25',
    dateLabel: tx('Oct 20–25, 2026'),
    was: tx('Two built-in propeller tunnels with small motors. It worked with no internet. The leak test passed on Oct 25, and the phone app and live camera worked.'),
    endedBy: null,
    kind: 'built',
    picture: null,
  },
  {
    id: 'floodscout-rebuild',
    name: tx('Floodscout rebuild'),
    from: '2026-10-28',
    to: '2026-10-28',
    dateLabel: tx('Oct 28, 2026'),
    was: tx('The breadboards were replaced by a screw-terminal ESP32 board and lever connectors.'),
    endedBy: null,
    kind: 'built',
    picture: null,
  },
  {
    id: 'folding-scout',
    name: tx('Folding scout'),
    from: '2026-10-29',
    to: '2026-10-30',
    dateLabel: tx('Oct 29–30, 2026'),
    was: tx('An idea only.'),
    endedBy: tx('Dropped.'),
    kind: 'idea',
    picture: null,
  },
  {
    id: 'floodscout-kit',
    name: tx('Floodscout Kit'),
    from: '2026-10-29',
    to: '2026-11-01',
    dateLabel: tx('Oct 29 – Nov 1, 2026'),
    was: tx('A home flood guardian for semi-basement homes, with a door sensor box.'),
    endedBy: tx('Dropped for the street-flood boat.'),
    kind: 'built',
    picture: null,
  },
  {
    id: 'mudsight',
    name: tx('Mudsight'),
    from: '2026-11-02',
    to: '2026-11-03',
    dateLabel: tx('Nov 2, 2026'),
    was: tx('A street-flood rescue boat on PVC pipe hulls. Brushless thrusters were added next.'),
    endedBy: tx('Renamed Delphylax on Nov 4.'),
    kind: 'built',
    picture: null,
  },
  {
    id: 'delphylax',
    name: tx('Delphylax'),
    from: '2026-11-04',
    to: null,
    dateLabel: tx('Renamed Nov 4, 2026. Build started Nov 5.'),
    was: tx('The current robot.'),
    endedBy: null,
    kind: 'current',
    picture: null,
  },
]

/** The first day on the build dial. */
export const DIAL_START = '2026-10-19'

/**
 * Why the Floodscout line ended. On the Journey timeline this sits between the last
 * Floodscout version and Mudsight; its failure card is `floodscout-weak`.
 */
export const FLOODSCOUT_END = {
  id: 'floodscout-end',
  headline: tx('Why we stopped building Floodscout.'),
  text: tx('Its small body and toy motors were too weak for real flood water.'),
  /** it sits after this version on the timeline */
  after: 'floodscout-kit',
  failureId: 'floodscout-weak',
} as const
