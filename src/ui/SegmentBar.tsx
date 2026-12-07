/**
 * Counts drawn as what they are: one cell per item, coloured by its status, with the key
 * under it. The proof board's 14 rows, the receipt's 52 lines and the 19 failures all use
 * it, so a reader sees the proportions before reading a single row.
 *
 * With `onSelect` the key is also a filter: each entry is a button (aria-pressed), and the
 * cells of the other statuses dim. A status with no items keeps its place in the key and
 * shows one empty outlined cell, because "none yet" is part of the picture.
 */
export interface Segment {
  id: string
  /** the status word, as the stamps print it */
  label: string
  count: number
  /** which status colour to use: the same names as the stamp classes (works, limit, next, on, dead ...) */
  tone: string
  /** what the status means, shown small beside the label */
  meaning?: string
}

export function SegmentBar({
  segments,
  selected = null,
  onSelect,
  label,
  showMeaning = false,
}: {
  segments: Segment[]
  selected?: string | null
  onSelect?: (id: string | null) => void
  /** what the bar counts, for screen readers ("14 features by proof stamp") */
  label: string
  showMeaning?: boolean
}) {
  return (
    <div className="segbar" data-filter={onSelect ? '' : undefined}>
      <div className="segbar__cells" role="img" aria-label={`${label}: ${segments.map((s) => `${s.count} ${s.label}`).join(', ')}`}>
        {segments.map((s) => (
          <span key={s.id} className={`segbar__run tone--${s.tone}`} data-zero={s.count === 0 || undefined} data-dim={selected !== null && selected !== s.id ? '' : undefined} style={{ flexGrow: Math.max(s.count, 0) }}>
            {Array.from({ length: Math.max(s.count, 1) }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        ))}
      </div>
      <ul className="segbar__key">
        {segments.map((s) => {
          const body = (
            <>
              <i className={`tone--${s.tone}`} aria-hidden />
              <b>{s.count}</b>
              <span>{s.label}</span>
              {showMeaning && s.meaning && <em>{s.meaning}</em>}
            </>
          )
          return (
            <li key={s.id}>
              {onSelect ? (
                <button type="button" aria-pressed={selected === s.id} disabled={s.count === 0} onClick={() => onSelect(selected === s.id ? null : s.id)}>
                  {body}
                </button>
              ) : (
                <span className="segbar__entry">{body}</span>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
