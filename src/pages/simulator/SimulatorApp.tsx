import { Download, FlaskConical } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import {
  EXPERIMENTS,
  EXPERIMENT_BY_ID,
  INTEGRITY_LABEL,
  applyOverrides,
  assumptionsHash,
  buildReport,
  reportsToCsv,
  reportsToJson,
  simulate,
  telemetryToCsv,
  type Assumptions,
  type Overrides,
  type Report,
  type RunResult,
} from '../../sim'
import { AssumptionsTab } from './AssumptionsTab'
import { Charts } from './Charts'
import { Dashboard, type PlayState } from './Dashboard'
import { DetailsTab } from './DetailsTab'
import { download } from './download'
import type { Scene } from './drawWorld'
import { EventLog } from './EventLog'
import { ExperimentList, type ListStatus } from './ExperimentList'
import { runEnd, sampleAt } from './format'
import { HardwareTab } from './HardwareTab'
import { HistoryTab } from './HistoryTab'
import { HISTORY_LIMIT, loadAssumptions, loadHistory, loadSeed, saveAssumptions, saveHistory, saveSeed } from './persist'
import { Playback } from './Playback'
import { Readouts } from './Readouts'
import { ReportView } from './ReportView'
import { WorldCanvas } from './WorldCanvas'
import { MenuButton } from '../../ui/Menu'
import { PageContext, rootFor } from '../../ui/root'

type Tab = 'details' | 'report' | 'history' | 'assumptions' | 'hardware'
const TABS: { id: Tab; label: string }[] = [
  { id: 'details', label: 'Test details' },
  { id: 'report', label: 'Report' },
  { id: 'history', label: 'History' },
  { id: 'assumptions', label: 'Assumptions' },
  { id: 'hardware', label: 'Hardware status' },
]

const NO_OVERRIDES: Overrides = {}

/**
 * Runs made in this visit, keyed by everything that shapes them (experiment, seed,
 * assumption fingerprint, scenario changes). Going back to earlier settings finds the earlier
 * run again. The oldest runs are dropped past this many, to bound memory.
 */
const RUN_CACHE = 48

/** this page, for the site's menu */
const PAGE = { id: 'simulator', root: rootFor('simulator') } as const

function addRuns(prev: Record<string, RunResult>, add: Record<string, RunResult>): Record<string, RunResult> {
  const next = { ...prev, ...add }
  const keys = Object.keys(next)
  for (const k of keys.slice(0, Math.max(0, keys.length - RUN_CACHE))) delete next[k]
  return next
}

function mergeHistory(prev: Report[], add: Report[]): Report[] {
  const ids = new Set(add.map((r) => r.run.runId))
  return [...add, ...prev.filter((r) => !ids.has(r.run.runId))].slice(0, HISTORY_LIMIT)
}

/** the page: the simulator, inside the site's page context, so the site's menu knows where it is and the way back */
export function SimulatorApp() {
  return (
    <PageContext.Provider value={PAGE}>
      <Simulator />
    </PageContext.Provider>
  )
}

function Simulator() {
  const [seed, setSeed] = useState(loadSeed)
  const [a, setA] = useState<Assumptions>(loadAssumptions)
  const [overrides, setOverrides] = useState<Record<string, Overrides>>({})
  const [selectedId, setSelectedId] = useState(EXPERIMENTS[0].id)
  const [runs, setRuns] = useState<Record<string, RunResult>>({})
  /** reports of the runs finished in this visit, by run id */
  const [reports, setReports] = useState<Record<string, Report>>({})
  const [history, setHistory] = useState<Report[]>(loadHistory)
  const [tab, setTab] = useState<Tab>('details')
  const [historyRunId, setHistoryRunId] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(4)
  const [follow, setFollow] = useState(false)
  const tRef = useRef(0)

  const hash = useMemo(() => assumptionsHash(a), [a])
  const keyFor = (id: string) => `${id}|${seed}|${hash}|${JSON.stringify(overrides[id] ?? NO_OVERRIDES)}`
  const currentRun = (id: string): RunResult | null => {
    return runs[keyFor(id)] ?? null
  }

  const def = EXPERIMENT_BY_ID[selectedId]
  const ov = overrides[selectedId] ?? NO_OVERRIDES
  const { env, initial } = useMemo(() => applyOverrides(def, ov), [def, ov])
  const run = currentRun(selectedId)
  const stale = !run && Object.keys(runs).some((k) => k.startsWith(`${selectedId}|`))
  const end = run ? runEnd(run) : 0
  const finished = run ? !!reports[run.runId] : false
  const play: PlayState = !run ? 'not-run' : playing ? 'running' : finished && t >= end - 1e-6 ? 'finished' : 'paused'
  const sample = run ? sampleAt(run, t) : null

  const scene: Scene = useMemo(
    () => ({ world: run?.world ?? def.world, env: run?.env ?? env, mission: run?.mission ?? def.mission, initial: run?.initial ?? initial, run, t, a, follow }),
    [run, def, env, initial, t, a, follow],
  )

  useEffect(() => {
    saveHistory(history)
  }, [history])
  useEffect(() => {
    saveAssumptions(a)
  }, [a])
  useEffect(() => {
    saveSeed(seed)
  }, [seed])

  const seek = (v: number) => {
    const safe = Number.isFinite(v) ? Math.max(0, v) : 0
    tRef.current = safe
    setT(safe)
  }

  /** a run reached its end: make its report and add it to the history */
  const finish = (r: RunResult) => {
    if (reports[r.runId]) return
    const rep = buildReport(r, a)
    setReports((prev) => ({ ...prev, [r.runId]: rep }))
    setHistory((prev) => mergeHistory(prev, [rep]))
  }
  const onEnded = useEffectEvent((r: RunResult) => finish(r))

  useEffect(() => {
    if (!playing || !run) return
    const endT = runEnd(run)
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      // a frame's timestamp can be a little older than the time the loop started: never step backwards
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = Math.max(last, now)
      const next = Math.max(0, Math.min(endT, tRef.current + dt * speed))
      tRef.current = next
      setT(next)
      if (next >= endT) {
        setPlaying(false)
        onEnded(run)
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, run, speed])

  const execute = (id: string): RunResult => {
    const r = simulate(EXPERIMENT_BY_ID[id], a, seed, overrides[id] ?? NO_OVERRIDES)
    setRuns((prev) => addRuns(prev, { [keyFor(id)]: r }))
    return r
  }

  const start = () => {
    setHistoryRunId(null)
    if (!run) {
      execute(selectedId)
      seek(0)
    } else if (t >= end - 1e-6) seek(0)
    setPlaying(true)
  }
  const pause = () => setPlaying(false)
  const reset = () => {
    setPlaying(false)
    seek(0)
  }
  const replay = () => {
    if (!run) return start()
    seek(0)
    setPlaying(true)
  }
  const skipToEnd = () => {
    const r = run ?? execute(selectedId)
    setPlaying(false)
    seek(runEnd(r))
    finish(r)
  }

  const select = (id: string) => {
    if (busy) return
    setSelectedId(id)
    setPlaying(false)
    setHistoryRunId(null)
    const r = currentRun(id)
    seek(r && reports[r.runId] ? runEnd(r) : 0)
  }

  const invalidate = () => {
    setPlaying(false)
    seek(0)
  }

  const fileName = (what: string, ext: string, h = hash, s = seed) => `delphylax-sim_${what}_seed${s}_${h}.${ext}`

  const exportReports = (reps: Report[], kind: 'csv' | 'json', what: string, set: Assumptions | null) => {
    if (kind === 'csv') download(fileName(what, 'csv'), reportsToCsv(reps), 'text/csv')
    else download(fileName(what, 'json'), reportsToJson(reps, set), 'application/json')
  }

  /** runs every experiment with the current seed, assumptions and scenario changes; reuses runs already made */
  const runAll = async (then?: 'csv' | 'json') => {
    if (busy) return
    setPlaying(false)
    const out: Record<string, RunResult> = {}
    const reps: Report[] = []
    for (const [i, d] of EXPERIMENTS.entries()) {
      setBusy(`Running ${i + 1} of ${EXPERIMENTS.length}`)
      await new Promise((r) => setTimeout(r, 0))
      const r = currentRun(d.id) ?? simulate(d, a, seed, overrides[d.id] ?? NO_OVERRIDES)
      out[keyFor(d.id)] = r
      reps.push(reports[r.runId] ?? buildReport(r, a))
    }
    setRuns((prev) => addRuns(prev, out))
    setReports((prev) => {
      const next = { ...prev }
      for (const r of reps) next[r.run.runId] ??= r
      return next
    })
    setHistory((prev) => mergeHistory(prev, reps))
    setBusy(null)
    seek(runEnd(out[keyFor(selectedId)]))
    if (then) exportReports(reps, then, 'all-15-experiments', a)
  }

  const viewing: Report | null = historyRunId ? (history.find((r) => r.run.runId === historyRunId) ?? null) : run ? (reports[run.runId] ?? null) : null
  const telemetryFor = (rep: Report): RunResult | null => Object.values(runs).find((r) => r.runId === rep.run.runId) ?? null

  const listStatus: Record<string, ListStatus> = Object.fromEntries(
    EXPERIMENTS.map((d) => {
      const r = currentRun(d.id)
      return [d.id, { result: r && reports[r.runId] ? reports[r.runId].result : null, modified: Object.keys(overrides[d.id] ?? {}).length > 0 }]
    }),
  )
  const doneCount = Object.values(listStatus).filter((s) => s.result).length

  return (
    <div className="sim">
      <header className="sim-head">
        <div className="sim-brand">
          <a href="../" className="sim-brand__home">
            Delphylax
          </a>
          <h1>
            <FlaskConical size={18} aria-hidden="true" /> Engineering test simulator
          </h1>
        </div>
        <p className="sim-integrity" role="note">
          <strong>{INTEGRITY_LABEL}</strong>
          <span>The robot has not been tested in water. Every result here comes from models with assumed, unmeasured constants.</span>
        </p>
        <div className="sim-head__tools">
          <SeedField key={seed} seed={seed} disabled={!!busy} onCommit={(v) => (setSeed(v), invalidate())} />
          <button type="button" className="btn" onClick={() => runAll()} disabled={!!busy}>
            Run all 15
          </button>
          <button type="button" className="btn" onClick={() => runAll('csv')} disabled={!!busy} title="Runs any experiment not yet run, then saves all 15 reports">
            <Download size={14} aria-hidden="true" /> All 15 CSV
          </button>
          <button type="button" className="btn" onClick={() => runAll('json')} disabled={!!busy} title="Runs any experiment not yet run, then saves all 15 reports">
            <Download size={14} aria-hidden="true" /> All 15 JSON
          </button>
          <span className="sim-head__status mono" aria-live="polite">
            {busy ?? `${doneCount} of 15 finished`}
          </span>
        </div>
        {/* the site's menu: the word here, and the knight at the window's edge on wide screens */}
        <div className="sim-head__menu">
          <MenuButton />
        </div>
      </header>

      <Dashboard def={def} env={env} initial={initial} sample={sample} play={play} t={t} end={end} result={run && reports[run.runId] ? reports[run.runId].result : null} modified={Object.keys(ov).length > 0} />

      <div className="sim-main">
        <ExperimentList selectedId={selectedId} status={listStatus} onSelect={select} />

        <div className="sim-center">
          <section className="panel sim-stage" aria-label="Virtual environment">
            <div className="panel__head">
              <h2 className="panel__title">
                <span className="mono">{def.id}</span> {def.name}
              </h2>
              <span className="note">Top-down, north up. Grid lines every metre, labels every 5 m.</span>
            </div>
            <WorldCanvas scene={scene} />
            <Legend />
            <Playback
              play={play}
              stale={stale}
              t={t}
              end={end}
              speed={speed}
              follow={follow}
              onStart={start}
              onPause={pause}
              onReset={reset}
              onReplay={replay}
              onSkip={skipToEnd}
              onSeek={seek}
              onSpeed={setSpeed}
              onFollow={setFollow}
            />
            {stale ? <p className="note warn">The seed, assumptions or scenario changed since this experiment last ran. Press Start to run it again.</p> : null}
          </section>
          <section className="panel" aria-label="Telemetry charts">
            <div className="panel__head">
              <h2 className="panel__title">Telemetry over time</h2>
              <span className="note">Shaded: failsafe active, or no LiDAR data. Hover to read, click to jump.</span>
            </div>
            <Charts run={run} t={t} a={a} onSeek={seek} />
          </section>
        </div>

        <div className="sim-side">
          <Readouts sample={sample} env={env} a={a} heatCount={def.world.heat.length} />
          <EventLog events={run ? run.events : null} t={t} onSeek={seek} />
        </div>
      </div>

      <section className="panel sim-tabs">
        <div className="sim-tabs__bar" role="tablist" aria-label="Experiment information">
          {TABS.map((x) => (
            <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-selected={tab === x.id} aria-controls={`panel-${x.id}`} className={tab === x.id ? 'on' : ''} onClick={() => setTab(x.id)}>
              {x.label}
              {x.id === 'history' && history.length ? <span className="count">{history.length}</span> : null}
              {x.id === 'report' && viewing ? <span className="count">ready</span> : null}
            </button>
          ))}
        </div>
        <div className="sim-tabs__panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'details' ? <DetailsTab def={def} env={env} initial={initial} a={a} overrides={ov} onOverride={(next) => (setOverrides((prev) => ({ ...prev, [selectedId]: next })), invalidate())} /> : null}
          {tab === 'report' ? (
            <ReportView
              report={viewing}
              fromHistory={!!historyRunId}
              onExportCsv={() => viewing && exportReports([viewing], 'csv', `${viewing.experiment.id}-report`, null)}
              onExportJson={() => viewing && exportReports([viewing], 'json', `${viewing.experiment.id}-report`, viewing.run.assumptionsHash === hash ? a : null)}
              onExportTelemetry={
                viewing && telemetryFor(viewing)
                  ? () => {
                      const r = telemetryFor(viewing)
                      if (r) download(fileName(`${viewing.experiment.id}-telemetry`, 'csv', r.assumptionsHash, r.seed), telemetryToCsv(r), 'text/csv')
                    }
                  : null
              }
              onShowCurrent={historyRunId && run && reports[run.runId] ? () => setHistoryRunId(null) : null}
            />
          ) : null}
          {tab === 'history' ? (
            <HistoryTab
              history={history}
              onOpen={(id) => (setHistoryRunId(id), setTab('report'))}
              onExportCsv={() => exportReports(history, 'csv', 'history', null)}
              onExportJson={() => exportReports(history, 'json', 'history', history.every((r) => r.run.assumptionsHash === hash) ? a : null)}
              onClear={() => {
                if (window.confirm(`Delete all ${history.length} saved reports from this browser? This cannot be undone.`)) {
                  setHistory([])
                  setHistoryRunId(null)
                }
              }}
            />
          ) : null}
          {tab === 'assumptions' ? <AssumptionsTab a={a} onChange={(next) => (setA(next), invalidate())} /> : null}
          {tab === 'hardware' ? <HardwareTab /> : null}
        </div>
      </section>

      <footer className="sim-foot">
        <p>
          Deterministic: the same experiment, seed and assumptions always give the same run. The operator and controller are stand-ins: the real robot is driven by a person on a phone, and none of the safety behaviours modelled here (failsafe, return on low
          charge, obstacle avoidance) is in its program yet.
        </p>
      </footer>
    </div>
  )
}

function SeedField({ seed, disabled, onCommit }: { seed: number; disabled: boolean; onCommit: (v: number) => void }) {
  const [text, setText] = useState(String(seed))
  const commit = () => {
    const v = Number(text)
    if (Number.isInteger(v) && v >= 0 && v <= 0xffffffff && v !== seed) onCommit(v)
    else setText(String(seed))
  }
  return (
    <label className="sim-seed">
      <span>Seed</span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        step={1}
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit()
        }}
      />
    </label>
  )
}

function Legend() {
  return (
    <ul className="sim-legend" aria-label="Map key">
      <li>
        <i className="ln cyan" /> track
      </li>
      <li>
        <i className="ln warn" /> returning
      </li>
      <li>
        <i className="ln fail" /> failsafe
      </li>
      <li>
        <i className="ln pod" /> holding
      </li>
      <li>
        <i className="ln beam" /> LiDAR echo
      </li>
      <li>
        <i className="ln nodata" /> LiDAR no reading
      </li>
      <li>
        <i className="dot person" /> person
      </li>
      <li>
        <i className="sq warm" /> warm object
      </li>
      <li>
        <i className="dot cand" /> candidate
      </li>
      <li>
        <i className="dot conf" /> confirmed
      </li>
      <li>
        <i className="sq fp" /> false positive
      </li>
      <li>
        <i className="ring sub" /> under water, unseen
      </li>
      <li>
        <i className="wedge" /> heat camera view
      </li>
    </ul>
  )
}
