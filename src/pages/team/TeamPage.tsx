import { Page } from '../../ui'
import { Hero } from './Hero'
import { Members } from './Members'
import { Loop } from './Loop'
import { TalkedTo } from './TalkedTo'
import { Fvi } from './Fvi'
import { Policy } from './Policy'
import './team-navy.css'

/** The Team page: head, the crew list, one real loop, who we talked to, Luna's block, Minnie's block. The end mark is in the shared footer. No 3D, no cards. */
export function TeamPage() {
  return (
    <Page id="team">
      <Hero />
      <Members />
      <Loop />
      <TalkedTo />
      <Fvi />
      <Policy />
    </Page>
  )
}
