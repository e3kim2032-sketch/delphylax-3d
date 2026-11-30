import type { ReactNode } from 'react'
import { Title } from '../../components/ui/primitives'

/**
 * A headline with one part of it in coral, as every section of the original page has.
 * `accent` is a phrase of the headline, or 'first' / 'last' for its first or last
 * sentence. The words themselves always come from the data file: if the phrase is not in
 * the headline, nothing is coloured.
 */
function accented(text: string, accent?: string): ReactNode {
  if (!accent) return text
  let phrase = accent
  if (accent === 'first' || accent === 'last') {
    const sentences = text.match(/[^.!?]+[.!?]+/g)
    if (!sentences || sentences.length < 2) return text
    phrase = (accent === 'first' ? sentences[0] : sentences[sentences.length - 1]).trim()
  }
  const at = text.indexOf(phrase)
  if (at < 0) return text
  return (
    <>
      {text.slice(0, at)}
      <span className="text-gradient sm:whitespace-nowrap">{phrase}</span>
      {text.slice(at + phrase.length)}
    </>
  )
}

/** The headline of a section. Nothing stands above it: the headline carries itself. */
export function SectionHead({ text, accent, className = '' }: { text: string; accent?: string; className?: string }) {
  return <Title className={`text-balance font-bold ${className}`}>{accented(text, accent)}</Title>
}
