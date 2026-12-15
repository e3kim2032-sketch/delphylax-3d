import { tx } from '../../data/text'

export const LABELS = {
  models: tx('Which 3D model to show'),
  modelBoat: tx('The boat'),
  modelPod: tx('The Pod'),
  cadCaption: tx('{name}, from its CAD file'),
  partCaption: tx('From its CAD file. {set}.'),
  dragModel: tx('Drag to turn it'),
  partsHead: tx('The parts, from their CAD files'),
  partsLead: tx('{n} part files. Pick one to turn it around.'),
  partsLeadRead: tx('{n} part files.'),
  partsWhere: tx('Each is the part as it was drawn.'),
} as const
