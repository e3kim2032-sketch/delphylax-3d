import type { CSSProperties } from 'react'
import { HERO, HOW } from '../../data/robot'
import { JOURNEY } from '../../data/journey'
import { SITE } from '../../data/site'
import { failureCounts, failureCounterText } from '../../data/derive'
import { t } from '../../data/text'
import { ClaimStamp, useHref } from '../../ui'
import { scrollToSection } from '../../hooks/useScrollSync'
import { useSiteStore, useLive3d } from '../../store/useSiteStore'
import './hero.css'

/*
  THE HERO IS STILL C (the manager's file: page builders do not edit it).
  docs/site-v2/shots/stills/c-cinematic.png is the picture Eddie picked (its headline has
  since become the robot's name): the camera low
  over the water, the warm low light behind the boat, haze and the light path on the
  water, searchlights on, the headline top left, the facts strip along the bottom.
  Since Dec 2026 (look 2) the type is a large serif and nothing is boxed: no pills, no cards.
  The scene itself is src/three/look.ts (look `c`), drawn by the page's 3D scene.

  Two rules from Eddie: the "3D model, not a photo" tag sits next to the boat, near its
  lower edge; and text keeps a contrast of at least 4.5 to 1 against the brightest water
  at 1440x900, 1280x800 and 390x844, by darkening the scene behind the text, never by
  changing the text (tools/check/contrast.cjs measures it).
*/

/**
 * The failure counter, set as one sentence in the headline face. Screen readers get the
 * sentence from derive.ts; the visible words are the same numbers and labels.
 */
function Counter() {
  const c = failureCounts()
  const cells: [number, string][] = [
    [c.broke, t(JOURNEY.counter.broke)],
    [c.fixed, t(JOURNEY.counter.fixed)],
    [c.dropped, t(JOURNEY.counter.dropped)],
    [c.open, t(JOURNEY.counter.open)],
  ]
  return (
    <p className="hero-counter" aria-label={failureCounterText()}>
      {cells.map(([n, label]) => (
        <span key={label} aria-hidden>
          {n} {label}.{' '}
        </span>
      ))}
    </p>
  )
}

export function Hero() {
  const href = useHref()
  const live3d = useLive3d()
  const toggleExploded = useSiteStore((s) => s.toggleExploded)
  const takeApart = () => {
    scrollToSection('how')
    if (live3d) window.setTimeout(() => toggleExploded(true), 900)
  }
  const caption = <span className="hero-caption">{t(HERO.picture.caption)}</span>
  const name = t(HERO.headline)
  // the name is set as two halves, so they can part as the hero scrolls away (src/motion/engine.ts).
  // The split is only for the motion: it is one word on screen and one word read aloud.
  const cut = name === 'Delphylax' ? 6 : Math.ceil(name.length / 2)
  const halves = [name.slice(0, cut), name.slice(cut)]

  return (
    <section id="hero" className="hero" data-live={live3d}>
      {/* the scene is darkened behind the words, so they stay readable over the bright water */}
      <div className="hero-shade" aria-hidden />

      <div className="hero-copy">
        <p className="hero-tags hero-rise">
          {SITE.competitions.map((c) => (
            <span key={c}>{c}</span>
          ))}
          <span>{t(SITE.kind)}</span>
          <span>{t(SITE.builtBy)}</span>
        </p>
        {/* each letter rises out of the baseline; the two halves, "Delphy" and "lax", part sideways on scroll; read aloud it is one word */}
        <h1 className="hero-title" aria-label={name}>
          {halves.map((part, k) => (
            <span key={k} data-part={k === 0 ? 'a' : 'b'} aria-hidden>
              {[...part].map((ch, i) => (
                <span key={i} className="hero-letter" style={{ '--i': (k === 0 ? 0 : halves[0].length) + i } as CSSProperties}>
                  <span>{ch}</span>
                </span>
              ))}
            </span>
          ))}
        </h1>
        {/* what the name means (Eddie, Dec 5, 2026) */}
        <p className="hero-meaning hero-rise">
          {t(SITE.meaning)}. {t(SITE.meaningFrom)}
        </p>
        <p className="hero-sentence hero-rise">{t(HERO.sentence)}</p>
        <div className="hero-rise hero-actions">
          <a className="hero-link" href={href('journey/')}>
            {t(HERO.journeyLink)}
          </a>
          <button type="button" className="hero-link" onClick={takeApart}>
            {t(HOW.takeApart)}
          </button>
        </div>
      </div>

      {/* Read mode (or no WebGL): the still picture of the model stands where the live boat floats */}
      {!live3d && (
        <figure className="hero-still">
          <img src={href(HERO.picture.file)} alt={t(HERO.picture.alt)} width={HERO.picture.width} height={HERO.picture.height} draggable={false} />
          <figcaption>{caption}</figcaption>
        </figure>
      )}
      {/* live: the tag sits by the boat's lower edge */}
      {live3d && <div className="hero-tag">{caption}</div>}

      {/* the counter and the three facts: words on the darkened water along the bottom, no boxes */}
      <div className="hero-strip hero-rise">
        <div className="hero-cell">
          <Counter />
        </div>
        {HERO.facts.map((f) => (
          <div key={f.claimId} className="hero-cell">
            <p>{t(f.text)}</p>
            <ClaimStamp id={f.claimId} plain />
          </div>
        ))}
      </div>
    </section>
  )
}
