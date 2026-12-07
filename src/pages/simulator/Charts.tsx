import { useId, useMemo, useState } from 'react'
import { CELLS, SAMPLE_DT, type Assumptions, type RunResult, type Sample } from '../../sim'
import { fmt } from './format'
import { useWidth } from './useWidth'

interface Series {
  label: string
  color: string
  dash?: boolean
  get: (s: Sample) => number | null
}

interface ChartDef {
  id: string
  title: string
  unit: string
  digits: number
  series: Series[]
  min?: number
  max?: number
  refs?: { v: number; label: string }[]
  /** shade the time when this holds */
  band?: { test: (s: Sample) => boolean; label: string }
}

const CYAN = '#4cc9e0'
const SECOND = '#c9b8ff'
const DIM = '#8c9aa6'

const failsafeBand = { test: (s: Sample) => s.failsafe, label: 'failsafe' }

function chartDefs(a: Assumptions): ChartDef[] {
  return [
    { id: 'charge', title: 'Charge', unit: '%', digits: 1, series: [{ label: 'estimated', color: CYAN, get: (s) => s.socEst }, { label: 'model', color: DIM, dash: true, get: (s) => s.soc }], refs: [{ v: a.reserveSoc, label: 'reserve' }] },
    { id: 'volt', title: 'Pack voltage', unit: 'V', digits: 2, series: [{ label: 'loaded', color: CYAN, get: (s) => s.vPack }], refs: [{ v: a.lvcCell * CELLS, label: 'cutoff' }] },
    { id: 'motor', title: 'Motor commands', unit: '%', digits: 0, min: -100, max: 100, series: [{ label: 'L', color: CYAN, get: (s) => s.cmdL }, { label: 'R', color: SECOND, get: (s) => s.cmdR }], band: failsafeBand },
    { id: 'rssi', title: 'WiFi signal', unit: 'dBm', digits: 0, series: [{ label: 'RSSI', color: CYAN, get: (s) => s.rssi }], band: failsafeBand },
    { id: 'loss', title: 'Packet loss, last 2 s', unit: '%', digits: 0, min: 0, max: 100, series: [{ label: 'loss', color: CYAN, get: (s) => s.loss }], band: failsafeBand },
    { id: 'lat', title: 'Latency, last 2 s', unit: 'ms', digits: 0, min: 0, series: [{ label: 'mean', color: CYAN, get: (s) => s.latency }], band: failsafeBand },
    { id: 'heat', title: 'Heat confidence', unit: '', digits: 2, min: 0, max: 1, series: [{ label: 'highest in view', color: CYAN, get: (s) => s.heatConf }], refs: [{ v: a.confirmConf, label: 'confirm' }] },
    {
      id: 'lidar',
      title: 'LiDAR beams with a reading',
      unit: '%',
      digits: 0,
      min: 0,
      max: 100,
      series: [{ label: 'valid', color: CYAN, get: (s) => s.lidarAvail * 100 }],
      band: { test: (s) => s.lidarAvail === 0, label: 'no data' },
    },
    { id: 'disp', title: 'Displacement', unit: 'm', digits: 2, min: 0, series: [{ label: 'by current', color: CYAN, get: (s) => s.drift }, { label: 'from start', color: SECOND, get: (s) => s.disp }] },
  ]
}

/** Nine small time charts sharing one time axis. Hover to read values, click to jump there. */
export function Charts({ run, t, a, onSeek }: { run: RunResult | null; t: number; a: Assumptions; onSeek: (t: number) => void }) {
  const defs = useMemo(() => chartDefs(a), [a])
  const [hover, setHover] = useState<number | null>(null)
  if (!run) return <p className="sim-empty">Charts fill in as the run plays. Press Start.</p>
  const end = run.samples[run.samples.length - 1]?.t ?? 0
  return (
    <div className="sim-charts">
      {defs.map((d) => (
        <Chart key={d.id} def={d} run={run} t={t} end={end} hover={hover} onHover={setHover} onSeek={onSeek} />
      ))}
    </div>
  )
}

const H = 92
const PAD = { l: 38, r: 6, t: 6, b: 14 }

function Chart({ def, run, t, end, hover, onHover, onSeek }: { def: ChartDef; run: RunResult; t: number; end: number; hover: number | null; onHover: (t: number | null) => void; onSeek: (t: number) => void }) {
  const [ref, width] = useWidth<HTMLDivElement>()
  const clip = `clip${useId().replace(/[^\w-]/g, '')}`
  const W = Math.max(120, width)
  const plotW = W - PAD.l - PAD.r
  const plotH = H - PAD.t - PAD.b

  const geo = useMemo(() => {
    const vals = def.series.flatMap((s) => run.samples.map(s.get)).filter((v): v is number => v !== null && Number.isFinite(v))
    let lo = def.min ?? (vals.length ? Math.min(...vals) : 0)
    let hi = def.max ?? (vals.length ? Math.max(...vals) : 1)
    for (const r of def.refs ?? []) {
      if (def.min === undefined) lo = Math.min(lo, r.v)
      if (def.max === undefined) hi = Math.max(hi, r.v)
    }
    if (hi - lo < 1e-6) {
      hi += 1
      lo -= 1
    }
    const span = hi - lo
    if (def.min === undefined) lo -= span * 0.08
    if (def.max === undefined) hi += span * 0.08
    const x = (tt: number) => PAD.l + (end > 0 ? (tt / end) * plotW : 0)
    const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * plotH
    const paths = def.series.map((s) => {
      let d = ''
      let pen = false
      for (const smp of run.samples) {
        const v = s.get(smp)
        if (v === null || !Number.isFinite(v)) {
          pen = false
          continue
        }
        d += `${pen ? 'L' : 'M'}${x(smp.t).toFixed(1)} ${y(v).toFixed(1)}`
        pen = true
      }
      return d
    })
    const bands: { x0: number; x1: number }[] = []
    if (def.band) {
      let start: number | null = null
      for (const smp of run.samples) {
        const on = def.band.test(smp)
        if (on && start === null) start = smp.t
        if (!on && start !== null) {
          bands.push({ x0: x(start), x1: x(smp.t) })
          start = null
        }
      }
      if (start !== null) bands.push({ x0: x(start), x1: x(end + SAMPLE_DT) })
    }
    return { lo, hi, x, y, paths, bands }
  }, [def, run, end, plotW, plotH])

  const shownT = hover !== null && hover <= t ? hover : t
  const smp = run.samples[Math.max(0, Math.min(run.samples.length - 1, Math.floor(shownT / SAMPLE_DT + 1e-6)))]
  const timeAt = (clientX: number, el: Element) => {
    const r = el.getBoundingClientRect()
    return Math.max(0, Math.min(end, ((clientX - r.left - PAD.l) / plotW) * end))
  }

  return (
    <figure className="sim-chart">
      <figcaption>
        <span>
          {def.title}
          {def.unit ? <em> {def.unit}</em> : null}
        </span>
        <span className="sim-chart__vals">
          {def.series.map((s) => {
            const v = s.get(smp)
            return (
              <span key={s.label} style={{ color: s.color }}>
                {def.series.length > 1 ? `${s.label} ` : ''}
                {v === null ? 'none' : fmt(v, def.digits)}
              </span>
            )
          })}
        </span>
      </figcaption>
      <div ref={ref}>
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          onPointerMove={(e) => onHover(timeAt(e.clientX, e.currentTarget))}
          onPointerLeave={() => onHover(null)}
          onClick={(e) => onSeek(Math.min(t, timeAt(e.clientX, e.currentTarget)))}
          role="img"
          aria-label={`${def.title} over time`}
        >
          <defs>
            <clipPath id={clip}>
              <rect x={0} y={0} width={geo.x(Math.min(t, end)) + 0.5} height={H} />
            </clipPath>
          </defs>
          <rect x={PAD.l} y={PAD.t} width={plotW} height={plotH} className="sim-chart__bg" />
          {[geo.lo, (geo.lo + geo.hi) / 2, geo.hi].map((v, i) => (
            <g key={i}>
              <line x1={PAD.l} x2={W - PAD.r} y1={geo.y(v)} y2={geo.y(v)} className="sim-chart__grid" />
              <text x={PAD.l - 4} y={geo.y(v) + 3} className="sim-chart__axis" textAnchor="end">
                {fmt(v, Math.abs(geo.hi - geo.lo) < 3 ? 1 : 0)}
              </text>
            </g>
          ))}
          <text x={PAD.l} y={H - 2} className="sim-chart__axis">
            0 s
          </text>
          <text x={W - PAD.r} y={H - 2} className="sim-chart__axis" textAnchor="end">
            {fmt(end, 0)} s
          </text>
          <g clipPath={`url(#${clip})`}>
            {geo.bands.map((b, i) => (
              <rect key={i} x={b.x0} width={Math.max(1, b.x1 - b.x0)} y={PAD.t} height={plotH} className="sim-chart__band" />
            ))}
            {geo.paths.map((d, i) => (
              <path key={i} d={d} fill="none" stroke={def.series[i].color} strokeWidth={1.4} strokeDasharray={def.series[i].dash ? '3 3' : undefined} />
            ))}
          </g>
          {(def.refs ?? []).map((r) => (
            <g key={r.label}>
              <line x1={PAD.l} x2={W - PAD.r} y1={geo.y(r.v)} y2={geo.y(r.v)} className="sim-chart__ref" />
              <text x={W - PAD.r - 2} y={geo.y(r.v) - 3} className="sim-chart__axis" textAnchor="end">
                {r.label}
              </text>
            </g>
          ))}
          <line x1={geo.x(Math.min(t, end))} x2={geo.x(Math.min(t, end))} y1={PAD.t} y2={PAD.t + plotH} className="sim-chart__now" />
          {hover !== null && hover <= t ? <line x1={geo.x(hover)} x2={geo.x(hover)} y1={PAD.t} y2={PAD.t + plotH} className="sim-chart__hover" /> : null}
        </svg>
      </div>
    </figure>
  )
}
