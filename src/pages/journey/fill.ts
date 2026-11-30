import { t, type Text } from '../../data/text'

/** Prints a text with its {slots} filled in from the data, for example fill(JOURNEY.brokeOn, { name: 'Delphylax' }). */
export const fill = (x: Text, values: Record<string, string>): string => t(x).replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole)
