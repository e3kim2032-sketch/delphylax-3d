import { createContext, useContext } from 'react'

/** What the Journey page shares: which model is on the 3D stage. */
export interface JourneyState {
  /** what is on the 3D stage: 'boat', 'pod', or the file name of a CAD model */
  model: string
  /** put a model on the stage and bring the stage into view */
  showModel: (model: string) => void
}

export const JourneyContext = createContext<JourneyState>({ model: 'boat', showModel: () => {} })
export const useJourney = () => useContext(JourneyContext)

/**
 * The CAD file Eddie has supplied for a version, if any: a file in public/models/versions
 * named after the version's id ("floodscout-v1.stl"). `files` is the build's list of what
 * is in that folder (virtual:models).
 */
export const cadOf = (versionId: string, files: string[]): string | null => files.find((name) => name.toLowerCase().replace(/\.[a-z]+$/, '') === versionId.toLowerCase()) ?? null
