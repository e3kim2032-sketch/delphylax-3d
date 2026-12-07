import type { EnvironmentSpec, ExperimentDef, InitialConditions, ResultClass, Sample } from '../../sim'
import { LINK_LABEL, MODE_LABEL, flowWord, fmt, resultTone } from './format'

export type PlayState = 'not-run' | 'running' | 'paused' | 'finished'

interface Props {
  def: ExperimentDef
  env: EnvironmentSpec
  initial: InitialConditions
  sample: Sample | null
  play: PlayState
  t: number
  end: number
  result: ResultClass | null
  modified: boolean
}

/** The strip of eight values across the top: the state of the run at the playback time. */
export function Dashboard({ def, env, initial, sample: s, play, t, end, result, modified }: Props) {
  const status = !s ? 'Ready at launch' : s.failsafe ? 'Failsafe: link lost' : MODE_LABEL[s.mode]
  const statusTone = !s ? '' : s.failsafe || s.mode === 'cutoff' ? 'fail' : s.mode === 'return' || s.avoiding || s.link === 'degraded' ? 'warn' : ''
  const charge = s ? s.socEst : initial.soc
  const chargeTone = charge <= 15 ? 'fail' : charge <= 25 ? 'warn' : ''
  const wifiTone = !s ? '' : s.link === 'lost' ? 'fail' : s.link === 'degraded' ? 'warn' : ''
  const current = s ? s.currentSpeed : env.currentSpeed

  return (
    <section className="sim-dash" aria-label="Run dashboard">
      <Tile title="Robot status" tone={statusTone} value={status} sub={s?.avoiding ? 'Steering round a LiDAR echo' : 'Simulated operator and controller'} />
      <Tile title="Battery" tone={chargeTone} value={`${fmt(charge, 0)} %`} sub={s ? `${fmt(s.vPack, 2)} V · model ${fmt(s.soc, 1)} %` : 'Estimated from pack voltage'}>
        <div className="sim-bar">
          <span style={{ width: `${Math.max(0, Math.min(100, charge))}%` }} className={chargeTone} />
        </div>
      </Tile>
      <Tile title="Thrusters L / R" value={s ? `${fmt(s.cmdL, 0)} / ${fmt(s.cmdR, 0)} %` : '0 / 0 %'} sub={s && (s.cmdL !== s.opL || s.cmdR !== s.opR) ? `Sent ${fmt(s.opL, 0)} / ${fmt(s.opR, 0)} %` : 'Command reaching each thruster'}>
        <div className="sim-thrust" aria-hidden="true">
          <Thrust v={s?.cmdL ?? 0} />
          <Thrust v={s?.cmdR ?? 0} />
        </div>
      </Tile>
      <Tile title="WiFi" tone={wifiTone} value={s ? `${fmt(s.rssi, 0)} dBm` : `${env.rssiNominal} dBm`} sub={s ? `${LINK_LABEL[s.link]} · loss ${fmt(s.loss, 0)} %` : 'At the reference distance'} />
      <Tile title="Water current" value={`${fmt(current, 2)} m/s`} sub={`Toward ${flowWord(env.currentDirDeg)} (${env.currentDirDeg}°)`}>
        <svg className="sim-arrow" viewBox="-10 -10 20 20" aria-hidden="true" style={{ transform: `rotate(${-env.currentDirDeg}deg)` }}>
          <path d="M-7 0H7M3-3.5 7 0 3 3.5" />
        </svg>
      </Tile>
      <Tile title="Water depth" value={s ? (s.depthRead === null ? 'no reading' : `${fmt(s.depthRead, 2)} m`) : `${fmt(env.depth, 1)} m`} sub={s ? 'Down sonar' : 'Scenario value'} />
      <Tile title="Active experiment" value={def.id} sub={`${def.name}${modified ? ' (modified)' : ''}`} mono />
      <Tile
        title="Mission"
        tone={play === 'finished' && result ? resultTone(result) : ''}
        value={play === 'not-run' ? 'Not run' : play === 'finished' && result ? result : play === 'running' ? 'Running' : 'Paused'}
        sub={play === 'not-run' ? `Up to ${def.duration} s` : `${fmt(t, 1)} of ${fmt(end, 1)} s`}
      />
    </section>
  )
}

function Tile({ title, value, sub, tone = '', mono = false, children }: { title: string; value: string; sub: string; tone?: string; mono?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`sim-tile ${tone}`}>
      <div className="sim-tile__title">{title}</div>
      <div className={`sim-tile__value ${mono ? 'mono' : ''}`}>{value}</div>
      {children}
      <div className="sim-tile__sub">{sub}</div>
    </div>
  )
}

function Thrust({ v }: { v: number }) {
  const h = Math.min(100, Math.abs(v)) / 2
  return (
    <span className="sim-thrust__col">
      <span className={v < 0 ? 'rev' : ''} style={{ height: `${h}%`, [v < 0 ? 'top' : 'bottom']: '50%' }} />
    </span>
  )
}
