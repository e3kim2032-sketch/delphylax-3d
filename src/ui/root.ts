import { createContext, useContext } from 'react'
import type { PageId } from '../data/site'

/**
 * Links in the data files are written relative to the site root ("journey/#f-x",
 * "#pod", "boat.webp"). A page turns one into a working link with `useHref()`, so the
 * site works wherever it is hosted, including under /delphylax-3d/ on GitHub Pages.
 */
export const PageContext = createContext<{ id: PageId; root: string }>({ id: 'robot', root: './' })

/** the path from this page back to the site root: "./" on Robot, "../" elsewhere */
export const rootFor = (id: PageId): string => (id === 'robot' ? './' : '../')

/** the address of each page, relative to the site root */
const PAGE_PATH: Record<PageId, string> = { robot: '', journey: 'journey/', materials: 'materials/', team: 'team/', simulator: 'simulator/' }

/**
 * Returns a function that resolves a root-relative link for the current page.
 * A link to an anchor on the page you are already on becomes a plain "#anchor".
 */
export function useHref() {
  const { id, root } = useContext(PageContext)
  return (rel: string): string => {
    if (/^(https?:|mailto:)/.test(rel)) return rel
    const own = PAGE_PATH[id]
    if (rel.startsWith('#')) return id === 'robot' ? rel : `${root}${rel}`
    if (own && rel.startsWith(`${own}#`)) return rel.slice(own.length)
    return `${root}${rel}`
  }
}

/** anchors other pages link to */
export const failureAnchor = (id: string) => `journey/#f-${id}`
export const versionAnchor = (id: string) => `journey/#v-${id}`
export const materialAnchor = (id: string) => `materials/#m-${id}`
