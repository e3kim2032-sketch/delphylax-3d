import { HARDWARE_GROUPS, HARDWARE_STATUS } from '../../sim'

/** What is real and what is not, from the site's one status file. */
export function HardwareTab() {
  return (
    <div className="sim-hw">
      {HARDWARE_GROUPS.map((g) => (
        <section key={g.id} className={`sim-hw__group ${g.id}`}>
          <h3>{g.title}</h3>
          <p className="note">{g.note}</p>
          <ul>
            {HARDWARE_STATUS.filter((h) => h.group === g.id).map((h) => (
              <li key={h.claimId}>
                <div className="sim-hw__row">
                  <strong>{h.feature}</strong>
                  <span className={`tag ${g.id}`}>{h.tag}</span>
                  <span className="note mono">{h.date}</span>
                </div>
                <p>{h.evidence}</p>
                <p className="note">In the simulator: {h.simRole}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
