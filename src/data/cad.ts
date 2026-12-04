import { tx, type Text } from './text'

/**
 * The real CAD files of the printed parts, from the collection Eddie supplied on
 * Dec 4, 2026 ("Delphylax_all_CAD"). Each file in public/models/cad is one of his own
 * part files, rewritten as a compact STL and otherwise unchanged. Names are the file
 * names, in words. The sets and their dates are the collection's own folders.
 *
 * `failureId` links a part to its failure story only where the records already tie the
 * two together (the saddles that printed with supports, the holder the fish finder would
 * not stay in). Nothing here says where a part is today: that is the receipt's job.
 */
export type CadSetId = 'first' | 'v3' | 'pod-supports' | 'sen0599'

export const CAD_SETS: Record<CadSetId, { label: Text; dates: Text }> = {
  first: { label: tx('First print set'), dates: tx('Nov 8–20') },
  v3: { label: tx('Saddles and thruster mounts, version 3'), dates: tx('Nov 10–21') },
  sen0599: { label: tx('Sonar holder for the SEN0599'), dates: tx('Nov 18') },
  'pod-supports': { label: tx('Pod supports and servo tower'), dates: tx('Dec 1') },
}
export const CAD_SET_ORDER: CadSetId[] = ['first', 'v3', 'sen0599', 'pod-supports']

export interface CadPart {
  /** the file in public/models/cad, without ".stl" */
  id: string
  name: Text
  set: CadSetId
  failureId: string | null
}

export const CAD_PARTS: CadPart[] = [
  { id: 'nose-cone', name: tx('Nose cone'), set: 'first', failureId: null },
  { id: 'tail-cone', name: tx('Tail cone'), set: 'first', failureId: null },
  { id: 'pipe-saddle', name: tx('Pipe saddle'), set: 'first', failureId: 'saddle-supports' },
  { id: 'thruster-mount', name: tx('Thruster mount'), set: 'first', failureId: 'saddle-supports' },
  { id: 'fin', name: tx('Fin'), set: 'first', failureId: null },
  { id: 'sensor-bezel', name: tx('Sensor bezel'), set: 'first', failureId: null },
  { id: 'sensor-bracket', name: tx('Sensor bracket'), set: 'first', failureId: null },
  { id: 'sonar-holder', name: tx('Sonar holder'), set: 'first', failureId: 'finder-zipties' },
  { id: 'shell-front', name: tx('Cabin shell, front'), set: 'first', failureId: null },
  { id: 'shell-middle', name: tx('Cabin shell, middle'), set: 'first', failureId: null },
  { id: 'shell-back', name: tx('Cabin shell, back'), set: 'first', failureId: null },
  { id: 'marker-rack', name: tx('Marker rack'), set: 'first', failureId: null },
  { id: 'marker-disc', name: tx('Marker disc'), set: 'first', failureId: null },
  { id: 'marker-shroud', name: tx('Marker shroud'), set: 'first', failureId: null },
  { id: 'pipe-saddle-v3', name: tx('Pipe saddle, version 3'), set: 'v3', failureId: 'saddle-supports' },
  { id: 'thruster-mount-v3', name: tx('Thruster mount, version 3'), set: 'v3', failureId: 'saddle-supports' },
  { id: 'sonar-holder-sen0599', name: tx('Sonar holder for the SEN0599'), set: 'sen0599', failureId: null },
  { id: 'servo-tower', name: tx('Servo tower'), set: 'pod-supports', failureId: null },
  { id: 'pod-support-curved', name: tx('Pod support, curved'), set: 'pod-supports', failureId: null },
  { id: 'pod-support-flat', name: tx('Pod support, flat'), set: 'pod-supports', failureId: null },
]

/** the stage's name for a part's model: its path under public/models */
export const cadModel = (id: string): string => `cad/${id}.stl`
export const cadPart = (model: string): CadPart | undefined => CAD_PARTS.find((p) => cadModel(p.id) === model)
export const cadOfFailure = (failureId: string): CadPart[] => CAD_PARTS.filter((p) => p.failureId === failureId)
