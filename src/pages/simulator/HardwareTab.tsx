import { fmtDate } from '../../data/derive'
import { HARDWARE_BY_STAMP } from '../../sim'

/** The real parts, grouped by their stamp in the site's one status file, with what was seen and how the simulator treats each. */
export function HardwareTab() {
  return (
    <div className="sim-hw">
      {HARDWARE_BY_STAMP.map((g) => (
        <section key={g.stamp} className={`sim-hw__group ${g.tone}`}>
          <h3>{g.heading}</h3>
          <ul>
            {g.items.map((h) => (
              <li key={h.claimId}>
                <div className="sim-hw__row">
                  <strong>{h.feature}</strong>
                  <span className="note mono">{fmtDate(h.date)}</span>
                </div>
                <p>{h.evidence}</p>
                {h.simRole ? <p className="note">In the simulator: {h.simRole}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
