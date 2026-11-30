import { PROOF_STAMPS, FAILURE_STAMPS, PART_STATUSES, PART_STATUS_UNCONFIRMED, PRICE_KINDS, CAUSES, type ProofStamp, type FailureStamp, type PartStatus, type PriceKind, type Cause } from '../data/status'
import { claim, fmtDate } from '../data/derive'
import { t, type Text } from '../data/text'

/**
 * One component draws every stamp on the site. The word is always printed (a stamp is
 * never colour alone), and a date sits under it when there is one.
 *
 *   <ClaimStamp id="thrusters" />            a proof stamp looked up in status.ts
 *   size="small" | "big"                    a smaller stamp for table rows, a bigger one for a card corner
 *   <Stamp kind="failure" value="FIXED" />   a failure stamp
 *   <Stamp kind="part" value="DEAD" />       a part status (null = not confirmed yet)
 *   <PriceMark kind="estimate" />            "est." / "rcpt."
 *   <CauseTag cause="wiring" />              a cause tag
 */
type Size = 'small' | 'normal' | 'big'
/** `plain`: the stamp set in running data, as a coloured square and the word, with no box around it */
type StampProps =
  | { kind: 'proof'; value: ProofStamp; date?: string | null; note?: Text | null; size?: Size; plain?: boolean }
  | { kind: 'failure'; value: FailureStamp; date?: string | null; note?: Text | null; size?: Size; plain?: boolean }
  | { kind: 'part'; value: PartStatus | null; date?: string | null; note?: Text | null; size?: Size; plain?: boolean }

export function Stamp(props: StampProps) {
  const { kind, value, date, note, size = 'normal', plain = false } = props
  let label: string
  if (value === null) label = t(PART_STATUS_UNCONFIRMED.label)
  else if (kind === 'proof') label = t(PROOF_STAMPS[value as ProofStamp].label)
  else if (kind === 'failure') label = t(FAILURE_STAMPS[value as FailureStamp].label)
  else label = t(PART_STATUSES[value as PartStatus].label)
  const sub = date ? fmtDate(date) : note ? t(note) : null
  return (
    <span className={`stamp stamp--${kind} stamp--${String(value ?? 'unconfirmed').toLowerCase()}${size === 'normal' ? '' : ` stamp--${size}`}${plain ? ' stamp--plain' : ''}`} data-stamp={value ?? 'UNCONFIRMED'}>
      <span className="stamp__word">{label}</span>
      {sub && <small className="stamp__date">{sub}</small>}
    </span>
  )
}

/** The proof stamp of a claim in status.ts, with its date. */
export function ClaimStamp({ id, size, plain }: { id: string; size?: Size; plain?: boolean }) {
  const c = claim(id)
  return <Stamp kind="proof" value={c.stamp} date={c.date} size={size} plain={plain} />
}

/** "est." or "rcpt." beside one of our own prices. Null draws nothing. */
export function PriceMark({ kind, long = false }: { kind: PriceKind | null; long?: boolean }) {
  if (!kind) return null
  return (
    <small className={`price-mark price-mark--${kind}${long ? ' price-mark--long' : ''}`} title={t(PRICE_KINDS[kind].meaning)}>
      {t(long ? PRICE_KINDS[kind].label : PRICE_KINDS[kind].short)}
    </small>
  )
}

/** The cause of a failure, on a label strip. Null draws nothing. */
export function CauseTag({ cause }: { cause: Cause | null }) {
  if (!cause) return null
  return <span className={`cause-tag cause-tag--${cause}`}>{t(CAUSES[cause].label)}</span>
}
