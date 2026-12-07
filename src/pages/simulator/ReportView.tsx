import { Download } from 'lucide-react'
import { fmtDate } from '../../data/derive'
import type { Report } from '../../sim'
import { clockTime, fmt, resultTone } from './format'

interface Props {
  report: Report | null
  fromHistory: boolean
  onExportCsv: () => void
  onExportJson: () => void
  onExportTelemetry: (() => void) | null
  onShowCurrent: (() => void) | null
}

/** The report generated when a run finishes: configuration, results against criteria, limits and what to test for real. */
export function ReportView({ report: r, fromHistory, onExportCsv, onExportJson, onExportTelemetry, onShowCurrent }: Props) {
  if (!r) return <p className="sim-empty">The report is generated when a run finishes. Press Start and let it play, or press To end.</p>
  const config = r.configuration
  return (
    <article className="sim-report">
      <div className="sim-report__label" role="note">
        {r.integrityLabel}
        <span>No water test has been done. These are model outputs, not measurements of the robot.</span>
      </div>

      <header className="sim-report__head">
        <div>
          <h3>
            {r.experiment.id}: {r.experiment.name}
          </h3>
          <p className="note mono">
            run {r.run.runId} · seed {r.run.seed} · assumptions {r.run.assumptionsHash}
            {r.run.modifiedFromSpec ? ' · scenario modified' : ''} · generated {clockTime(r.generatedAt)}
          </p>
          {fromHistory ? (
            <p className="note">
              Saved report from the history.{' '}
              {onShowCurrent ? (
                <button type="button" className="link" onClick={onShowCurrent}>
                  Show the current run’s report instead
                </button>
              ) : null}
            </p>
          ) : null}
        </div>
        <div className={`sim-result big ${resultTone(r.result)}`}>
          <span>{r.result}</span>
          <small>synthetic</small>
        </div>
      </header>
      {r.resultNote ? <p className="note warn">Result capped at WARNING: {r.resultNote}</p> : null}

      <div className="sim-report__actions">
        <button type="button" className="btn small" onClick={onExportCsv}>
          <Download size={14} aria-hidden="true" /> Report CSV
        </button>
        <button type="button" className="btn small" onClick={onExportJson}>
          <Download size={14} aria-hidden="true" /> Report JSON
        </button>
        <button type="button" className="btn small" onClick={onExportTelemetry ?? undefined} disabled={!onExportTelemetry} title={onExportTelemetry ? 'Every 4 Hz sample of this run' : 'Telemetry is kept only for runs made in this visit'}>
          <Download size={14} aria-hidden="true" /> Telemetry CSV
        </button>
      </div>

      <RealTests hardware={r.hardware} />

      <section>
        <h4>Engineering conclusion</h4>
        <p>{r.conclusion}</p>
      </section>

      <section>
        <h4>Acceptance criteria</h4>
        <table className="tbl">
          <thead>
            <tr>
              <th>Criterion</th>
              <th>Threshold</th>
              <th>Simulated value</th>
              <th>Result</th>
            </tr>
          </thead>
          <tbody>
            {r.criteria.map((c) => (
              <tr key={c.id}>
                <td>{c.label}</td>
                <td>{c.threshold}</td>
                <td className="mono">{c.value}</td>
                <td>
                  <span className={`badge ${resultTone(c.result)}`}>{c.result}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="cols-2">
        <section>
          <h4>Expected behaviour</h4>
          <ul className="list">
            {r.expected.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h4>Simulated observations</h4>
          <ul className="list">
            {r.observed.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h4>Telemetry summary</h4>
        <dl className="kv grid">
          {r.telemetrySummary.map((x) => (
            <div key={x.label}>
              <dt>{x.label}</dt>
              <dd className="mono">{x.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="cols-2">
        <section>
          <h4>Physical tests this needs</h4>
          <ul className="list">
            {r.recommendations.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h4>Limitations</h4>
          <ul className="list">
            {r.limitations.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h4>Configuration</h4>
        <div className="cols-3">
          <dl className="kv">
            {Object.entries(config.initialConditions).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{String(v)}</dd>
              </div>
            ))}
          </dl>
          <dl className="kv">
            {Object.entries(config.environment).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{String(v)}</dd>
              </div>
            ))}
          </dl>
          <dl className="kv">
            {Object.entries(config.mission).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{String(v)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="note">
          {config.changedAssumptions.length
            ? `Changed assumptions: ${config.changedAssumptions.map((c) => `${c.label} ${c.value} ${c.unit} (default ${c.default})`).join('; ')}.`
            : 'All assumptions at their defaults.'}
        </p>
      </section>

      <section>
        <h4>Real hardware behind this experiment</h4>
        <table className="tbl">
          <thead>
            <tr>
              <th>Part</th>
              <th>Status</th>
              <th>In this simulator</th>
            </tr>
          </thead>
          <tbody>
            {r.hardware.map((h) => (
              <tr key={h.feature}>
                <td>{h.feature}</td>
                <td>
                  {h.status}
                  <span className="note"> {h.date}</span>
                </td>
                <td>{h.inThisSimulator}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {r.keyEvents.length ? (
        <section>
          <h4>Key events</h4>
          <ol className="sim-report__events">
            {r.keyEvents.map((e, i) => (
              <li key={i} className={e.severity}>
                <span className="mono">{fmt(e.t, 1)} s</span> {e.message}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </article>
  )
}

/**
 * The parts behind this experiment that have been tested on the real robot, with the stamp,
 * date and what was seen, all from the site's status file. None of it was in water, so the
 * line under them says so in the file's own words, and the result stays synthetic.
 */
function RealTests({ hardware }: { hardware: Report['hardware'] }) {
  const tested = hardware.filter((h) => h.tested)
  if (!tested.length) return null
  const water = hardware.find((h) => h.claimId === 'water-test')
  return (
    <section className="sim-real">
      <h4>Tested on the real robot</h4>
      <ul>
        {tested.map((h) => (
          <li key={h.claimId}>
            <strong>{h.feature}</strong>
            <span className="tag verified">{h.stampLabel}</span>
            <span className="note mono">{fmtDate(h.date)}</span>
            <span className="sim-real__seen">{h.evidence}</span>
          </li>
        ))}
      </ul>
      <p className="note">
        {water ? `${water.feature}: ${water.evidence} ` : ''}The result of this experiment is synthetic.
      </p>
    </section>
  )
}
