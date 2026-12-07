import { PROOF } from '../../data/robot'
import { PROOF_STAMPS, PROOF_STAMP_ORDER, type Claim, type ProofStamp } from '../../data/status'
import { SITE } from '../../data/site'
import { AS_OF_LABEL, fmtDate, measuredCount, proofBoard } from '../../data/derive'
import { t } from '../../data/text'
import { Fold, SegmentBar, Stamp, type Segment } from '../../ui'
import { FailureLinks } from './FailureLinks'
import { LABELS } from './labels'
import './sections.css'

/** the name of a stamp's colour, as the shared `.tone--…` classes spell it */
const tone = (stamp: ProofStamp) => stamp.toLowerCase()

/**
 * The date a group prints once, for all its rows: the date most of its rows carry (the
 * later one when two are as common). A row with another date prints its own.
 */
function groupDate(rows: Claim[]): string {
  const seen = new Map<string, number>()
  for (const c of rows) seen.set(c.date, (seen.get(c.date) ?? 0) + 1)
  return [...seen].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0][0]
}

/** The headline with its last sentence in coral, as the section has always had it. The words are the data file's. */
function Headline({ text }: { text: string }) {
  const sentences = text.match(/[^.!?]+[.!?]+/g)
  const last = sentences && sentences.length > 1 ? sentences[sentences.length - 1].trim() : null
  if (!last) return <>{text}</>
  const at = text.lastIndexOf(last)
  return (
    <>
      {text.slice(0, at)}
      <span className="text-gradient sm:whitespace-nowrap">{last}</span>
    </>
  )
}

/**
 * The proof board: the section a judge looks for, drawn as its own data. It is a band
 * from edge to edge on one dark ground, with no card in it.
 *
 * The picture is the bar: one cell for each of the board's rows, coloured by its stamp,
 * in the stamps' own order, with what each stamp means in the key under it. A stamp no
 * row has reached keeps its empty cell. The cells are counted from the rows, and the
 * count is checked: they add up to the rows below, or the page fails loudly.
 *
 * Under the bar the rows stand grouped by stamp, as a report is laid out: what works,
 * the limitations, the future improvements (Eddie, Dec 5, 2026). A group says its name,
 * its count and its date once; a row prints only what is its own: the feature, the
 * evidence, and the failure stories behind it, each with its fix.
 */
export function ProofBoard() {
  const rows = proofBoard()
  const groups = PROOF_STAMP_ORDER.map((stamp) => ({ stamp, rows: rows.filter((c) => c.stamp === stamp) }))
  if (groups.reduce((sum, g) => sum + g.rows.length, 0) !== rows.length) throw new Error('The proof board tally does not add up to its rows')

  const tally = t(LABELS.proof.tally).replace('{n}', String(rows.length))
  // A stamp no row carries is left out of the bar, except Measured: "none measured yet" is the point.
  // (Simulated is used elsewhere on the page, so "0 Simulated" here read as a contradiction.)
  const segments: Segment[] = groups
    .filter((g) => g.rows.length > 0 || g.stamp === 'MEASURED')
    .map((g) => ({
    id: g.stamp,
    label: t(PROOF_STAMPS[g.stamp].group),
    count: g.rows.length,
    tone: tone(g.stamp),
    meaning: t(PROOF_STAMPS[g.stamp].meaning),
  }))

  return (
    <section id="proof" className="rb-band">
      <div className="rb-band__ground">
        <div className="rb-band__in">
          <div className="rb-band__head">
            <div>
              <h2 className="text-balance font-display text-4xl font-bold leading-[1.04] text-[#f3ede1] sm:text-5xl lg:text-[3.6rem]">
                <Headline text={t(PROOF.headline)} />
              </h2>
              <p className="mt-4 text-[1.0625rem] leading-relaxed text-[#eef3f6] sm:text-lg">{t(PROOF.intro)}</p>
            </div>
            {/* the date, said once for the whole board */}
            <p className="rb-band__asof">
              {t(SITE.factsAsOf)} <time dateTime={SITE.asOf}>{AS_OF_LABEL}</time>
            </p>
          </div>

          {/* the picture: every row of the board as one cell, by stamp */}
          <div className="rb-bar">
            {measuredCount() === 0 && <p className="rb-bar__none">{t(PROOF.noneMeasured)}</p>}
            <div className="rb-bar__caption">
              <h3>{t(PROOF.legend)}</h3>
              <span>{tally}</span>
            </div>
            <SegmentBar segments={segments} label={tally} showMeaning />
          </div>

          {/* the rows, grouped by stamp: a group says its stamp and its date once */}
          <Fold label={t(LABELS.proof.open).replace('{n}', String(rows.length))}>
            <div className="rb-groups">
              {groups
                .filter((g) => g.rows.length > 0)
                .map((g) => {
                  const date = groupDate(g.rows)
                  return (
                    <section key={g.stamp} className={`rb-group tone--${tone(g.stamp)}`} aria-labelledby={`proof-${tone(g.stamp)}`}>
                      <div className="rb-group__head">
                        <h3 id={`proof-${tone(g.stamp)}`}>
                          <i aria-hidden />
                          {t(PROOF_STAMPS[g.stamp].group)} <b>{g.rows.length}</b>
                        </h3>
                        <time dateTime={date}>{fmtDate(date)}</time>
                      </div>
                      <ul className="rb-rows">
                        {g.rows.map((c) => (
                          <li key={c.id}>
                            <h4>{t(c.feature)}</h4>
                            <div className="min-w-0">
                              {/* only a row whose date is not the group's prints a date of its own */}
                              {c.date !== date && (
                                <div className="rb-rows__own">
                                  <Stamp kind="proof" value={c.stamp} date={c.date} plain />
                                </div>
                              )}
                              <p>{t(c.evidence)}</p>
                              {c.failureIds.length > 0 && (
                                <>
                                  <div className="rb-rows__label">{t(PROOF.failureLink)}</div>
                                  <FailureLinks ids={c.failureIds} withFix />
                                </>
                              )}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                })}
            </div>
          </Fold>
        </div>
      </div>
    </section>
  )
}
