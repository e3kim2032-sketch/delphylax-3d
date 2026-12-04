import { Page } from '../../ui'
import { Hero } from './Hero'
import { Members } from './Members'
import { Loop } from './Loop'
import { TalkedTo } from './TalkedTo'
import { Fvi } from './Fvi'
import { Policy } from './Policy'
import './team-navy.css'

/**
 * The Team page, as a run of full-window scenes (look 2): the head, one scene per member,
 * one real loop that scrolls sideways, what the fire station told us, Luna's block,
 * Minnie's block. Each scene is one flat colour with one statement; the detail is folded
 * away until the reader opens it. No 3D.
 */
export function TeamPage() {
  return (
    <Page id="team" bare>
      <Hero />
      <Members />
      <Loop />
      <TalkedTo />
      <Fvi />
      <Policy />
    </Page>
  )
}
