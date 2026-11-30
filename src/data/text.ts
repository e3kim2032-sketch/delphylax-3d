/**
 * Every piece of reader-facing text on the v2 pages is a `Text`, so a Korean field can
 * be added later without touching a page. Pages never print a bare string from data:
 * they call `t(x)`.
 */
export type Text = { en: string; ko?: string }

/** The text to show. Today that is English; a language switch would live here. */
export const t = (x: Text): string => x.en

/** Short way to write an English-only Text in the data files. */
export const tx = (en: string): Text => ({ en })
