import { Pause, Play, Repeat, RotateCcw, SkipForward } from 'lucide-react'
import type { PlayState } from './Dashboard'

const SPEEDS = [1, 2, 4, 8, 16] as const

interface Props {
  play: PlayState
  stale: boolean
  t: number
  end: number
  speed: number
  follow: boolean
  onStart: () => void
  onPause: () => void
  onReset: () => void
  onReplay: () => void
  onSkip: () => void
  onSeek: (t: number) => void
  onSpeed: (s: number) => void
  onFollow: (f: boolean) => void
}

/** Start, pause, reset, replay, speed and a scrubber for the recorded run. */
export function Playback(p: Props) {
  const hasRun = p.play !== 'not-run'
  const startLabel = !hasRun || p.stale ? 'Start' : p.play === 'finished' ? 'Start again' : 'Resume'
  return (
    <div className="sim-play" role="group" aria-label="Simulation controls">
      {p.play === 'running' ? (
        <button type="button" className="btn primary" onClick={p.onPause}>
          <Pause size={15} aria-hidden="true" /> Pause
        </button>
      ) : (
        <button type="button" className="btn primary" onClick={p.onStart}>
          <Play size={15} aria-hidden="true" /> {startLabel}
        </button>
      )}
      <button type="button" className="btn" onClick={p.onReset} disabled={!hasRun}>
        <RotateCcw size={15} aria-hidden="true" /> Reset
      </button>
      <button type="button" className="btn" onClick={p.onReplay} disabled={!hasRun}>
        <Repeat size={15} aria-hidden="true" /> Replay
      </button>
      <button type="button" className="btn" onClick={p.onSkip} title="Run to the end at once">
        <SkipForward size={15} aria-hidden="true" /> To end
      </button>
      <label className="sim-scrub">
        <span className="sr-only">Playback time</span>
        <input type="range" min={0} max={Math.max(0.25, p.end)} step={0.25} value={Math.min(p.t, p.end)} disabled={!hasRun} onChange={(e) => p.onSeek(Number(e.target.value))} />
      </label>
      <div className="sim-seg" role="radiogroup" aria-label="Playback speed">
        {SPEEDS.map((s) => (
          <button key={s} type="button" role="radio" aria-checked={p.speed === s} className={p.speed === s ? 'on' : ''} onClick={() => p.onSpeed(s)}>
            {s}×
          </button>
        ))}
      </div>
      <label className="sim-check">
        <input type="checkbox" checked={p.follow} onChange={(e) => p.onFollow(e.target.checked)} /> Follow boat
      </label>
    </div>
  )
}
