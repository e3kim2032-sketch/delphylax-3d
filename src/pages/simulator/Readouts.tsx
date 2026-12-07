import type { Assumptions, EnvironmentSpec, Sample } from '../../sim'
import { fmt } from './format'

interface Props {
  sample: Sample | null
  env: EnvironmentSpec
  a: Assumptions
  heatCount: number
}

/** Live telemetry at the playback time, then the sensors the robot does not have. */
export function Readouts({ sample: s, env, a, heatCount }: Props) {
  const lidarText = !s ? '—' : s.lidarAvail === 0 ? 'UNAVAILABLE' : `${fmt(s.lidarAvail * 100, 0)} % of beams`
  const lidarMin = !s ? '—' : s.lidarAvail === 0 ? 'no reading' : s.lidarMin === null ? `no echo within ${a.lidarRange} m` : `${fmt(s.lidarMin, 2)} m`
  return (
    <section className="panel sim-readouts" aria-label="Live telemetry">
      <h2 className="panel__title">Live telemetry</h2>
      <dl className="sim-dl">
        <Row k="Pack voltage" v={s ? `${fmt(s.vPack, 2)} V` : '—'} />
        <Row k="Charge, estimated" v={s ? `${fmt(s.socEst, 1)} %` : '—'} note="from loaded voltage" />
        <Row k="Charge, model" v={s ? `${fmt(s.soc, 1)} %` : '—'} note="simulator truth" />
        <Row k="Motor command L" v={s ? `${fmt(s.cmdL, 0)} %` : '—'} />
        <Row k="Motor command R" v={s ? `${fmt(s.cmdR, 0)} %` : '—'} />
        <Row k="WiFi signal" v={s ? `${fmt(s.rssi, 0)} dBm` : '—'} />
        <Row k="Packet loss, 2 s" v={s ? `${fmt(s.loss, 0)} %` : '—'} tone={s && s.loss >= 50 ? 'fail' : s && s.loss >= 10 ? 'warn' : ''} />
        <Row k="Latency, 2 s" v={!s ? '—' : s.latency === null ? 'nothing delivered' : `${fmt(s.latency, 0)} ms`} tone={s && s.latency === null ? 'fail' : ''} />
        <Row k="Failsafe" v={s ? (s.failsafe ? 'ACTIVE' : 'off') : '—'} tone={s?.failsafe ? 'fail' : ''} />
        <Row k="Heat confidence" v={s ? fmt(s.heatConf, 2) : '—'} note={s ? s.heatLabel : heatCount ? `${heatCount} heat source${heatCount > 1 ? 's' : ''} placed` : 'none placed'} />
        <Row k="LiDAR valid" v={lidarText} tone={s && s.lidarAvail === 0 ? 'unavail' : s && s.lidarAvail < 0.6 ? 'warn' : ''} />
        <Row k="LiDAR nearest echo" v={lidarMin} tone={s && s.lidarAvail === 0 ? 'unavail' : ''} />
        <Row k="Water current" v={`${fmt(s ? s.currentSpeed : env.currentSpeed, 2)} m/s`} />
        <Row k="Moved by current" v={s ? `${fmt(s.drift, 2)} m` : '—'} note="displacement, ground truth" />
        <Row k="From start" v={s ? `${fmt(s.disp, 2)} m` : '—'} />
        <Row k="Off planned path" v={!s ? '—' : s.xte === null ? 'n/a' : `${fmt(s.xte, 2)} m`} />
        <Row k="Speed over ground" v={s ? `${fmt(s.sog, 2)} m/s` : '—'} />
      </dl>
      <h3 className="panel__sub">Sensors with no data</h3>
      <dl className="sim-dl">
        <Row k="Sonar" v="NON-OPERATIONAL" tone="unavail" note="no depth, nothing under water" />
        <Row k="Tilt sensor" v="NO SENSOR" tone="fail" note="removed; no tip-over stop" />
        <Row k="GPS" v="not used" tone="unavail" note="disconnected" />
        <Row k="Water depth" v={`${fmt(env.depth, 1)} m`} note="scenario, not measured" />
      </dl>
    </section>
  )
}

function Row({ k, v, note, tone = '' }: { k: string; v: string; note?: string; tone?: string }) {
  return (
    <div className="sim-dl__row">
      <dt>{k}</dt>
      <dd className={tone}>
        {v}
        {note ? <small>{note}</small> : null}
      </dd>
    </div>
  )
}
