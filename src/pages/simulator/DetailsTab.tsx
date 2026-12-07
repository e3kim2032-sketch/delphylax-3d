import { hardwareFor, sensorInputs, type Assumptions, type EnvironmentSpec, type ExperimentDef, type InitialConditions, type Overrides } from '../../sim'
import { flowWord } from './format'

interface Props {
  def: ExperimentDef
  env: EnvironmentSpec
  initial: InitialConditions
  a: Assumptions
  overrides: Overrides
  onOverride: (o: Overrides) => void
}

/** Everything about the selected experiment before it runs, and the scenario values a student may change. */
export function DetailsTab({ def, env, initial, a, overrides, onOverride }: Props) {
  const set = <K extends keyof Overrides>(key: K, value: Overrides[K], base: Overrides[K]) => {
    const next = { ...overrides }
    if (value === base) delete next[key]
    else next[key] = value
    onOverride(next)
  }
  const modified = Object.keys(overrides).length > 0
  return (
    <div className="sim-details">
      <p className="lead">{def.purpose}</p>

      <div className="cols-2">
        <section>
          <h3>Initial conditions</h3>
          <dl className="kv">
            <KV k="Charge at start" v={`${initial.soc} %`} />
            <KV k="Start position" v={`${initial.x} m, ${initial.y} m`} />
            <KV k="Heading" v={`${initial.headingDeg}°`} />
            <KV k="Lights" v={initial.lightsOn ? 'on' : 'off'} />
            <KV k="Mission" v={`${def.mission.kind}, ${def.mission.waypoints.length} waypoints, ${def.mission.speed} m/s target`} />
            {def.mission.openLoop ? <KV k="Open-loop commands" v={`L ${def.mission.openLoop.cmdL * 100} %, R ${def.mission.openLoop.cmdR * 100} % for ${def.mission.openLoop.duration} s`} /> : null}
            <KV k="Time limit" v={`${def.duration} s`} />
          </dl>
        </section>
        <section>
          <h3>Environment</h3>
          <dl className="kv">
            <KV k="Current" v={`${env.currentSpeed} m/s toward ${flowWord(env.currentDirDeg)} (${env.currentDirDeg}°)`} />
            <KV k="Water depth" v={`${env.depth} m (scenario; the robot cannot measure it)`} />
            <KV k="Light" v={env.ambient} />
            <KV k="WiFi at reference distance" v={`${env.rssiNominal} dBm at ${a.rssiRefDist} m`} />
            <KV k="WiFi interruptions" v={env.dropouts.length ? env.dropouts.map((d) => `${d.start} s for ${d.duration} s`).join('; ') : 'none'} />
            <KV k="LiDAR readings valid" v={`${Math.round(env.lidarAvailability * 100)} % on average, bursts of ${env.lidarBurst} s`} />
            <KV k="Obstacles" v={def.world.obstacles.filter((o) => o.kind !== 'building').map((o) => `${o.id} ${o.label.toLowerCase()}`).join(', ') || 'buildings only'} />
            <KV k="Heat sources" v={def.world.heat.map((h) => `${h.id} ${h.label.toLowerCase()}, +${h.dT} °C${h.visible < 1 ? `, ${Math.round(h.visible * 100)} % visible` : ''}`).join('; ') || 'none'} />
            {def.world.submerged.length ? <KV k="Under the surface" v={def.world.submerged.map((s) => `${s.id} ${s.label.toLowerCase()} (no sensor can see it)`).join('; ')} /> : null}
          </dl>
        </section>
      </div>

      <section className="sim-overrides">
        <div className="panel__head">
          <h3>Change the scenario</h3>
          <button type="button" className="btn small" onClick={() => onOverride({})} disabled={!modified}>
            Use the experiment’s values
          </button>
        </div>
        <p className="note">A changed run is marked “modified” in its report and run id. The experiment’s own values are restored with the button.</p>
        <div className="sim-sliders">
          <Slider label="Current speed" unit="m/s" min={0} max={1} step={0.05} value={overrides.currentSpeed ?? def.env.currentSpeed} onChange={(v) => set('currentSpeed', v, def.env.currentSpeed)} digits={2} />
          <Slider label="Current flows toward" unit="°" min={0} max={355} step={5} value={overrides.currentDirDeg ?? def.env.currentDirDeg} onChange={(v) => set('currentDirDeg', v, def.env.currentDirDeg)} digits={0} />
          <Slider label="WiFi at reference distance" unit="dBm" min={-95} max={-40} step={1} value={overrides.rssiNominal ?? def.env.rssiNominal} onChange={(v) => set('rssiNominal', v, def.env.rssiNominal)} digits={0} />
          <Slider label="Charge at start" unit="%" min={5} max={100} step={1} value={overrides.soc ?? def.initial.soc} onChange={(v) => set('soc', v, def.initial.soc)} digits={0} />
          <Slider
            label="LiDAR readings valid"
            unit="%"
            min={0}
            max={100}
            step={5}
            value={Math.round((overrides.lidarAvailability ?? def.env.lidarAvailability) * 100)}
            onChange={(v) => set('lidarAvailability', v / 100, def.env.lidarAvailability)}
            digits={0}
          />
          <label className="sim-slider">
            <span>Light</span>
            <select value={overrides.ambient ?? def.env.ambient} onChange={(e) => set('ambient', e.target.value as 'day' | 'night', def.env.ambient)}>
              <option value="day">day</option>
              <option value="night">night</option>
            </select>
          </label>
        </div>
      </section>

      <section>
        <h3>Sensor inputs</h3>
        <table className="tbl">
          <tbody>
            {sensorInputs({ env }, a).map((s) => (
              <tr key={s.sensor}>
                <th scope="row">{s.sensor}</th>
                <td>
                  <span className={`tag ${s.state === 'modelled' ? 'model' : s.state === 'absent' || s.state === 'non-operational' ? 'off' : 'dim'}`}>{s.state}</span>
                </td>
                <td>{s.input}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="cols-2">
        <section>
          <h3>Expected behaviour</h3>
          <ul className="list">
            {def.expected.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Acceptance criteria</h3>
          <table className="tbl">
            <thead>
              <tr>
                <th>Criterion</th>
                <th>Threshold</th>
              </tr>
            </thead>
            <tbody>
              {def.criteria.map((c) => (
                <tr key={c.id}>
                  <td>{c.label}</td>
                  <td>{c.threshold}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {def.capAtWarning ? <p className="note warn">Best possible result is WARNING: {def.capAtWarning}</p> : null}
        </section>
      </div>

      <div className="cols-2">
        <section>
          <h3>Real hardware this test leans on</h3>
          <ul className="list hw">
            {hardwareFor(def.dependsOn).map((h) => (
              <li key={h.claimId}>
                <strong>{h.feature}</strong> <span className={`tag ${h.group}`}>{h.tag}</span>
                <span className="note">{h.simRole}</span>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Limits of this experiment</h3>
          <ul className="list">
            {def.limitations.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  )
}

function Slider({ label, unit, min, max, step, value, digits, onChange }: { label: string; unit: string; min: number; max: number; step: number; value: number; digits: number; onChange: (v: number) => void }) {
  return (
    <label className="sim-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number((Math.round(Number(e.target.value) / step) * step).toFixed(4)))} />
      <output>
        {value.toFixed(digits)} {unit}
      </output>
    </label>
  )
}
