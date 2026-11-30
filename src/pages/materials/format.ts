import { t, type Text } from '../../data/text'

/**
 * Puts values from the data into a label's {slots}:
 * fill(tx('As of {date}'), { date: 'Nov 30, 2026' }) gives 'As of Nov 30, 2026'.
 * The whole sentence stays one Text, so a Korean version can order its words freely.
 */
export const fill = (x: Text, values: Record<string, string | number>): string =>
  t(x).replace(/\{(\w+)\}/g, (slot: string, key: string) => (key in values ? String(values[key]) : slot))

/** 10000 gives '$10,000' */
export const usd = (n: number): string => `$${n.toLocaleString('en-US')}`
