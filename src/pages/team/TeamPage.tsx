import { Page } from '../../ui'
import { Boat, Hero } from './Hero'
import './team-navy.css'

/**
 * The Team page: the three of us (a photo, the name, the role), then the one boat. Nothing
 * else (Eddie, Dec 15, 2026: "just a super simple one, don't show my entire journey").
 * The blocks that used to follow (Loop, TalkedTo, Fvi, Policy) are kept in this folder
 * and their words in src/data/team.ts, off the page.
 */
export function TeamPage() {
  return (
    <Page id="team" bare>
      <Hero />
      <Boat />
    </Page>
  )
}
