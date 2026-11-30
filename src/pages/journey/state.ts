import { createContext, useContext } from 'react'
import { PARTS_LEGEND, type PartId } from '../../data/research'
import { FAILURE_PART } from '../../data/failureParts'

/**
 * What the whole Journey page shares: the failure card that is chosen (its part is ringed
 * on the 3D boat) and the day the build dial stands on.
 */
export interface JourneyState {
  /** id of the chosen failure, or null before anything is chosen */
  chosen: string | null
  choose: (id: string) => void
  /** choose a failure and bring the boat into view (the small button on a phone card) */
  showOnBoat: (id: string) => void
  /** the day the dial stands on, as an ISO date */
  day: string
}

export const JourneyContext = createContext<JourneyState>({ chosen: null, choose: () => {}, showOnBoat: () => {}, day: '' })
export const useJourney = () => useContext(JourneyContext)

/** the part of the boat a failure happened to, or null when there is nothing on the boat to point at */
export const partOf = (failureId: string): PartId | null => FAILURE_PART[failureId] ?? null

/** the part's name as the 3D model's legend spells it */
export const partName = (id: PartId): string => PARTS_LEGEND.find((p) => p.id === id)?.name ?? id
