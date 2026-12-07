import { useState } from 'react'
import { ASSUMPTIONS, ASSUMPTION_GROUPS, assumptionsHash, type AssumptionDef, type AssumptionKey, type Assumptions } from '../../sim'

interface Props {
  a: Assumptions
  onChange: (next: Assumptions) => void
}

const BASIS: Record<AssumptionDef['basis'], string> = { documented: 'Documented', 'team-estimate': 'Team estimate', model: 'Model choice' }

/** Every constant the models use. None is a measured performance figure of the robot. */
export function AssumptionsTab({ a, onChange }: Props) {
  const changed = ASSUMPTIONS.filter((d) => a[d.key] !== d.default).length
  const set = (key: AssumptionKey, v: number) => onChange({ ...a, [key]: v })
  const reset = () => onChange(Object.fromEntries(ASSUMPTIONS.map((d) => [d.key, d.default])) as Assumptions)
  return (
    <div className="sim-assume">
      <div className="sim-report__actions">
        <span className="note">
          Fingerprint <span className="mono">{assumptionsHash(a)}</span>, {changed ? `${changed} changed from default` : 'all defaults'}. Every value is unverified: only the hull length and the 3-cell pack are documented, and neither is a performance
          measurement. Changing a value makes earlier runs stale; press Start to run again.
        </span>
        <button type="button" className="btn small" onClick={reset} disabled={!changed}>
          Restore all defaults
        </button>
      </div>
      {ASSUMPTION_GROUPS.map((g) => (
        <section key={g}>
          <h3>{g}</h3>
          <div className="tbl-wrap">
            <table className="tbl assume">
              <thead>
                <tr>
                  <th>Assumption</th>
                  <th>Value</th>
                  <th>Basis</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {ASSUMPTIONS.filter((d) => d.group === g).map((d) => (
                  <tr key={d.key} className={a[d.key] !== d.default ? 'changed' : ''}>
                    <td>
                      {d.label}
                      {a[d.key] !== d.default ? (
                        <button type="button" className="link small" onClick={() => set(d.key, d.default)}>
                          default {d.default}
                        </button>
                      ) : null}
                    </td>
                    <td className="val">
                      {'options' in d && d.options ? (
                        <select value={a[d.key]} onChange={(e) => set(d.key, Number(e.target.value))} aria-label={d.label}>
                          {d.options.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <NumberField key={a[d.key]} def={d} value={a[d.key]} onCommit={(v) => set(d.key, v)} />
                      )}
                    </td>
                    <td>
                      <span className={`tag ${d.basis === 'documented' ? 'verified' : 'model'}`}>{BASIS[d.basis]}</span>
                      <span className="tag off">unverified</span>
                    </td>
                    <td className="src">{d.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}

/** a number box that commits on Enter or when it loses focus, clamped to the allowed range */
function NumberField({ def, value, onCommit }: { def: AssumptionDef; value: number; onCommit: (v: number) => void }) {
  const [text, setText] = useState(String(value))
  const commit = () => {
    const v = Number(text)
    if (text.trim() === '' || !Number.isFinite(v)) return setText(String(value))
    const clamped = Math.min(def.max, Math.max(def.min, v))
    if (clamped !== value) onCommit(clamped)
    else setText(String(value))
  }
  return (
    <span className="num">
      <input
        type="number"
        inputMode="decimal"
        min={def.min}
        max={def.max}
        step={def.step}
        value={text}
        aria-label={`${def.label}, ${def.unit}, ${def.min} to ${def.max}`}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
        }}
      />
      <span>{def.unit}</span>
    </span>
  )
}
