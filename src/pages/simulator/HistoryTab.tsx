import type { Report } from '../../sim'
import { clockTime, resultTone } from './format'

interface Props {
  history: Report[]
  onOpen: (runId: string) => void
  onExportCsv: () => void
  onExportJson: () => void
  onClear: () => void
}

/** Every finished run, newest first. Saved in this browser only. */
export function HistoryTab({ history, onOpen, onExportCsv, onExportJson, onClear }: Props) {
  if (!history.length) return <p className="sim-empty">No finished runs yet. Each run you finish is listed here with its report.</p>
  return (
    <div>
      <div className="sim-report__actions">
        <button type="button" className="btn small" onClick={onExportCsv}>
          History CSV
        </button>
        <button type="button" className="btn small" onClick={onExportJson}>
          History JSON
        </button>
        <button type="button" className="btn small danger" onClick={onClear}>
          Clear history
        </button>
        <span className="note">Kept in this browser only. Same experiment, seed and assumptions always give the same run id and result.</span>
      </div>
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              <th>Finished</th>
              <th>Experiment</th>
              <th>Run id</th>
              <th>Seed</th>
              <th>Assumptions</th>
              <th>Result</th>
              <th>
                <span className="sr-only">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {history.map((r) => (
              <tr key={r.run.runId}>
                <td>{clockTime(r.generatedAt)}</td>
                <td>
                  {r.experiment.id} {r.experiment.name}
                  {r.run.modifiedFromSpec ? <span className="tag dim">modified</span> : null}
                </td>
                <td className="mono">{r.run.runId}</td>
                <td className="mono">{r.run.seed}</td>
                <td className="mono">{r.run.assumptionsHash}</td>
                <td>
                  <span className={`badge ${resultTone(r.result)}`}>{r.result}</span>
                </td>
                <td>
                  <button type="button" className="btn small" onClick={() => onOpen(r.run.runId)}>
                    Open report
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
