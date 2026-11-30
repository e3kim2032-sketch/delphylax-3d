import type { PartStatus } from '../../data/status'

/** What the reader chose to see: every line, the lines with one status, or the lines with no status on record. */
export type Choice = 'ALL' | PartStatus | 'UNCONFIRMED'

/** Is a line with this status shown under this choice? A line stores "not confirmed yet" as `null`. */
export const matches = (choice: Choice, status: PartStatus | null): boolean => choice === 'ALL' || (choice === 'UNCONFIRMED' ? status === null : status === choice)
